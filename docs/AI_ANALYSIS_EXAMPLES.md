# Example AI Analysis Outputs

These show how `GET /api/surveillance/analyze.json` answers the two example
questions from the spec. All numbers below are real output from this backend
against the mock data (see `SAMPLE_API_RESPONSES.md` for the raw JSON).

---

### Example 1

**Input**
- Disease: Malaria
- Time: Last 6 months
- Region: Dar es Salaam

**AI-style narrative answer** (built from the `analyze.json` fields):

> Dar es Salaam recorded **20,763 malaria cases** over the last 6 months,
> essentially flat versus the prior 6 months (21,287 cases, **-2.5%**) —
> trend direction: **Stable**. **Kigamboni**, **Temeke** and **Ubungo** are
> the most affected districts. No outbreak warning is currently raised.
> Mortality is low: 61 deaths against 15,075 confirmed cases (**0.4%**).
> Kigamboni is the area to keep an eye on — its case count is up **19.4%**
> versus the previous period, ahead of every other district, and malaria
> here (as region-wide) tends to peak March–May during the long rains, a
> season this window is exiting.

---

### Example 2

**Input**
- Disease: Cholera
- Time: 2 years
- Region: All Tanzania

**AI-style narrative answer**:

> Over the last 2 years, Tanzania recorded **29,185 cholera cases**, an
> **increasing** trend region-wide (note: the previous 2-year window has
> very little data since the dataset horizon starts there — a real
> deployment would compare against a longer DHIS2 history). **Dar es
> Salaam**, **Zanzibar** and **Mwanza** carry the highest burden — consistent
> with cholera's known link to dense urban populations and coastal/poor
> -sanitation areas. Several sharp multi-week outbreak windows appear in the
> historical trend data (`historical_outbreak_periods`), each lasting
> several weeks, which is the classic cholera outbreak signature rather
> than a steady background rate. An outbreak warning is currently active.
> Risk going forward is elevated in Dar es Salaam and Zanzibar specifically;
> other regions show comparatively low, steady case counts.

---

## How this maps to the module's endpoints

| Spec requirement | Where it comes from |
|---|---|
| Total cases | `total_cases` |
| Trend direction | `trend_direction` / `growth_rate_percentage` |
| Highest affected districts | `highest_affected_districts` |
| Comparison with previous period | `previous_period_cases` + `growth_rate_percentage` |
| Outbreak warning | `outbreak_warning` |
| Mortality analysis | `mortality_analysis` |
| Recommended investigation areas | `recommended_investigation_areas` |
| Historical outbreak periods | `historical_outbreak_periods` |
| Regions with highest burden | `region_comparison` (when `region=All`) |
| Seasonal patterns | `seasonal_pattern` + `peak_months` |
| Future risk prediction | `risk_prediction` |

This module produces the **structured numbers** a real AI/LLM layer would
reason over to generate the narrative paragraphs above — it does not call an
LLM itself. Wiring `analyze.json`'s response into a prompt for an LLM (e.g.
via the Claude API) is the natural next step to produce the actual
free-text narrative.
