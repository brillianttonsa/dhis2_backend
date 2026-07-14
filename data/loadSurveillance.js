const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

const DATA_DIR = path.join(__dirname, "..", "data");

function loadCsv(filename, numericFields = []) {
  const raw = fs.readFileSync(path.join(DATA_DIR, filename), "utf-8");
  const records = parse(raw, { columns: true, skip_empty_lines: true });
  for (const record of records) {
    for (const field of numericFields) {
      if (record[field] !== undefined && record[field] !== "") {
        record[field] = Number(record[field]);
      }
    }
  }
  return records;
}

let cache = null;

function loadAll() {
  if (cache) return cache;

  const cases = loadCsv("disease_cases.csv", [
    "patient_count", "confirmed_cases", "suspected_cases",
    "deaths", "recovered_cases", "rainfall_mm", "temperature_celsius",
  ]).map((r) => ({ ...r, report_date_ts: Date.parse(r.report_date) }));

  const regions = loadCsv("regions.csv", ["population"]);

  const facilities = loadCsv("facilities.csv", ["latitude", "longitude"]);

  const trends = loadCsv("disease_trends.csv", [
    "total_cases", "new_cases", "growth_rate_percentage",
    "mortality_rate", "incidence_rate_per_100000",
  ]).map((r) => ({
    ...r,
    period_start_ts: Date.parse(r.period_start),
    period_end_ts: Date.parse(r.period_end),
  }));

  // region -> total population (sum of ward-level rows in regions.csv)
  const regionPopulation = {};
  for (const r of regions) {
    regionPopulation[r.region_name] = (regionPopulation[r.region_name] || 0) + r.population;
  }

  const maxCaseDate = cases.reduce((max, r) => Math.max(max, r.report_date_ts), 0);

  cache = { cases, regions, facilities, trends, regionPopulation, maxCaseDate };
  return cache;
}

module.exports = { loadAll };
