const express = require("express");
const { loadAll } = require("../data/loadSurveillance");

const router = express.Router();

const DAY_MS = 24 * 60 * 60 * 1000;

const TIME_RANGE_DAYS = {
  week: 7,
  "1week": 7,
  "2weeks": 14,
  "1month": 30,
  "6months": 182,
  "1year": 365,
  "2years": 730,
};

function normalizeTimeRange(input) {
  const key = String(input || "1month").toLowerCase().replace(/\s+/g, "");
  return TIME_RANGE_DAYS[key] || TIME_RANGE_DAYS["1month"];
}

function isAllRegions(region) {
  if (!region) return true;
  const r = region.toLowerCase();
  return r === "all" || r === "all tanzania" || r === "tanzania";
}

function isAllDiseases(disease) {
  if (!disease) return true;
  return disease.toLowerCase() === "all";
}

function sumBy(rows, field) {
  return rows.reduce((total, r) => total + (Number(r[field]) || 0), 0);
}

function groupSum(rows, keyField, valueField) {
  const map = new Map();
  for (const r of rows) {
    const key = r[keyField];
    map.set(key, (map.get(key) || 0) + (Number(r[valueField]) || 0));
  }
  return [...map.entries()].map(([key, value]) => ({ [keyField]: key, [valueField]: value }));
}

function trendDirection(growthRatePercentage) {
  if (growthRatePercentage > 10) return "Increasing";
  if (growthRatePercentage < -10) return "Decreasing";
  return "Stable";
}

// ---- Reference / lookup endpoints ----

router.get("/diseases.json", (req, res) => {
  const { cases } = loadAll();
  const map = new Map();
  for (const r of cases) {
    if (!map.has(r.disease_name)) map.set(r.disease_name, r.disease_category);
  }
  res.json({
    diseases: [...map.entries()].map(([disease_name, disease_category]) => ({
      disease_name,
      disease_category,
    })),
  });
});

router.get("/regions.json", (req, res) => {
  const { regions } = loadAll();
  res.json({ regions });
});

router.get("/facilities.json", (req, res) => {
  const { facilities } = loadAll();
  const { region, district } = req.query;
  let result = facilities;
  if (region) result = result.filter((f) => f.region === region);
  if (district) result = result.filter((f) => f.district === district);
  res.json({ facilities: result });
});

// ---- Raw / filtered case reports (paginated - 100k rows) ----

router.get("/cases.json", (req, res) => {
  const { cases } = loadAll();
  const { disease, region, district, from, to } = req.query;
  const limit = Math.min(Number(req.query.limit) || 100, 1000);
  const offset = Number(req.query.offset) || 0;

  let filtered = cases;
  if (disease && !isAllDiseases(disease)) filtered = filtered.filter((r) => r.disease_name === disease);
  if (region && !isAllRegions(region)) filtered = filtered.filter((r) => r.region === region);
  if (district) filtered = filtered.filter((r) => r.district === district);
  if (from) filtered = filtered.filter((r) => r.report_date_ts >= Date.parse(from));
  if (to) filtered = filtered.filter((r) => r.report_date_ts <= Date.parse(to));

  res.json({
    total: filtered.length,
    limit,
    offset,
    results: filtered.slice(offset, offset + limit).map(({ report_date_ts, ...rest }) => rest),
  });
});

// ---- Aggregated trend rows (precomputed weekly/monthly) ----

router.get("/trends.json", (req, res) => {
  const { trends } = loadAll();
  const { disease, region, periodType } = req.query;

  let filtered = trends;
  if (disease && !isAllDiseases(disease)) filtered = filtered.filter((r) => r.disease_name === disease);
  if (region && !isAllRegions(region)) filtered = filtered.filter((r) => r.region === region);
  if (periodType) filtered = filtered.filter((r) => r.period_type.toLowerCase() === periodType.toLowerCase());

  res.json({ trends: filtered.map(({ period_start_ts, period_end_ts, ...rest }) => rest) });
});

// ---- Main "AI analytics" mock endpoint ----
// Inputs mirror the mobile app: disease name, time range, region.
router.get("/analyze.json", (req, res) => {
  const { cases, trends, regionPopulation, maxCaseDate } = loadAll();
  const disease = req.query.disease || "All";
  const region = req.query.region || "All Tanzania";
  const rangeDays = normalizeTimeRange(req.query.timeRange);

  const periodEnd = maxCaseDate;
  const periodStart = periodEnd - rangeDays * DAY_MS;
  const prevPeriodEnd = periodStart;
  const prevPeriodStart = prevPeriodEnd - rangeDays * DAY_MS;

  let scoped = cases;
  if (!isAllDiseases(disease)) scoped = scoped.filter((r) => r.disease_name === disease);
  if (!isAllRegions(region)) scoped = scoped.filter((r) => r.region === region);

  const current = scoped.filter((r) => r.report_date_ts > periodStart && r.report_date_ts <= periodEnd);
  const previous = scoped.filter((r) => r.report_date_ts > prevPeriodStart && r.report_date_ts <= prevPeriodEnd);

  const totalCases = sumBy(current, "patient_count");
  const previousTotalCases = sumBy(previous, "patient_count");
  const growthRatePercentage = previousTotalCases > 0
    ? Number((((totalCases - previousTotalCases) / previousTotalCases) * 100).toFixed(2))
    : 0;

  const totalDeaths = sumBy(current, "deaths");
  const totalConfirmed = sumBy(current, "confirmed_cases");
  const mortalityRatePercentage = totalConfirmed > 0
    ? Number(((totalDeaths / totalConfirmed) * 100).toFixed(2))
    : 0;

  // Highest affected districts (or regions, when scanning all of Tanzania)
  const byDistrict = groupSum(current, "district", "patient_count")
    .sort((a, b) => b.patient_count - a.patient_count)
    .slice(0, 5);

  const byRegion = isAllRegions(region)
    ? groupSum(current, "region", "patient_count").sort((a, b) => b.patient_count - a.patient_count)
    : null;

  // Districts driving the increase: compare current vs previous per district
  const prevByDistrictMap = new Map(groupSum(previous, "district", "patient_count").map((d) => [d.district, d.patient_count]));
  const investigationAreas = groupSum(current, "district", "patient_count")
    .map((d) => {
      const prevCount = prevByDistrictMap.get(d.district) || 0;
      const districtGrowth = prevCount > 0
        ? Number((((d.patient_count - prevCount) / prevCount) * 100).toFixed(2))
        : (d.patient_count > 0 ? 100 : 0);
      return { district: d.district, current_cases: d.patient_count, previous_cases: prevCount, growth_rate_percentage: districtGrowth };
    })
    .sort((a, b) => b.growth_rate_percentage - a.growth_rate_percentage)
    .slice(0, 3);

  // Outbreak warning: sharp growth, or a district-level spike far above its own history
  const outbreakWarning = growthRatePercentage > 30 || investigationAreas.some((a) => a.growth_rate_percentage > 75);

  // Historical outbreak periods pulled from the precomputed weekly trends
  let trendScope = trends.filter((t) => t.period_type === "Weekly");
  if (!isAllDiseases(disease)) trendScope = trendScope.filter((t) => t.disease_name === disease);
  if (!isAllRegions(region)) trendScope = trendScope.filter((t) => t.region === region);
  const historicalOutbreakPeriods = trendScope
    .filter((t) => t.growth_rate_percentage > 50 && t.total_cases > 5)
    .sort((a, b) => b.growth_rate_percentage - a.growth_rate_percentage)
    .slice(0, 10)
    .map((t) => ({
      region: t.region,
      period_start: t.period_start,
      period_end: t.period_end,
      total_cases: t.total_cases,
      growth_rate_percentage: t.growth_rate_percentage,
    }));

  // Seasonal pattern: average cases per calendar month across the whole dataset for this scope
  let seasonalScope = cases;
  if (!isAllDiseases(disease)) seasonalScope = seasonalScope.filter((r) => r.disease_name === disease);
  if (!isAllRegions(region)) seasonalScope = seasonalScope.filter((r) => r.region === region);
  const monthTotals = new Map();
  const monthCounts = new Map();
  for (const r of seasonalScope) {
    const month = new Date(r.report_date_ts).getUTCMonth(); // 0-11
    monthTotals.set(month, (monthTotals.get(month) || 0) + r.patient_count);
    monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
  }
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const seasonalPattern = monthNames.map((name, idx) => ({
    month: name,
    average_cases_per_report: monthCounts.get(idx) ? Number((monthTotals.get(idx) / monthCounts.get(idx)).toFixed(2)) : 0,
  }));
  const peakMonths = [...seasonalPattern].sort((a, b) => b.average_cases_per_report - a.average_cases_per_report).slice(0, 3).map((m) => m.month);

  // Naive forward risk signal: rising trend + heading into a historically high month
  const nextMonthIdx = (new Date(periodEnd).getUTCMonth() + 1) % 12;
  const headingIntoPeakSeason = peakMonths.includes(monthNames[nextMonthIdx]);
  const riskPrediction = growthRatePercentage > 0 && headingIntoPeakSeason
    ? "Elevated risk — cases are trending up heading into a historically high-incidence month"
    : growthRatePercentage > 0
      ? "Watch closely — cases are trending up"
      : "No immediate elevated risk detected from current trend";

  res.json({
    query: { disease, region, timeRange: req.query.timeRange || "1month", rangeDays },
    period: {
      current_start: new Date(periodStart).toISOString().slice(0, 10),
      current_end: new Date(periodEnd).toISOString().slice(0, 10),
      previous_start: new Date(prevPeriodStart).toISOString().slice(0, 10),
      previous_end: new Date(prevPeriodEnd).toISOString().slice(0, 10),
    },
    total_cases: totalCases,
    previous_period_cases: previousTotalCases,
    trend_direction: trendDirection(growthRatePercentage),
    growth_rate_percentage: growthRatePercentage,
    highest_affected_districts: byDistrict,
    region_comparison: byRegion,
    outbreak_warning: outbreakWarning,
    mortality_analysis: {
      total_deaths: totalDeaths,
      total_confirmed_cases: totalConfirmed,
      mortality_rate_percentage: mortalityRatePercentage,
    },
    recommended_investigation_areas: investigationAreas,
    historical_outbreak_periods: historicalOutbreakPeriods,
    seasonal_pattern: seasonalPattern,
    peak_months: peakMonths,
    risk_prediction: riskPrediction,
  });
});

module.exports = router;
