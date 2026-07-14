# DHIS2 Metadata Mapping

How the mock fields relate to real DHIS2 metadata objects, so this module can
later be swapped for a real DHIS2 instance with minimal code changes.

| Mock field / concept | Real DHIS2 equivalent |
|---|---|
| `disease_name` | Data Element (e.g. "Malaria cases", tracked under a Program Stage for a surveillance Tracker Program) |
| `disease_category` | Data Element Category / Category Combo |
| `region_name`, `district_name`, `ward_name` | Organisation Unit hierarchy (`organisationUnits`), levels 2/3/4 |
| `facility_id`, `facility_name` | Organisation Unit (level 5, `orgUnit`) |
| `facility_level` | Organisation Unit Group ("Facility Type") |
| `ownership` | Organisation Unit Group ("Ownership") or a custom attribute |
| `reporting_period` (ISO week) | DHIS2 `Weekly` Period type, e.g. `2026W15` |
| `period_start` / `period_end` (monthly) | DHIS2 `Monthly` Period type, e.g. `202607` |
| `patient_count`, `confirmed_cases`, `suspected_cases`, `deaths`, `recovered_cases` | Data Values (`dataValueSets`) tied to a Data Element + Category Option Combo |
| `incidence_rate_per_100000` | Indicator, computed from a case Data Element ÷ a population Data Element × 100,000 |
| `growth_rate_percentage`, `mortality_rate` | Program Indicators / Analytics-derived indicators |
| Basic Auth (`admin` / `district`) | Same credentials as the public DHIS2 demo instance (`play.im.dhis2.org`) |

## Equivalent real DHIS2 API calls

| This module | Real DHIS2 |
|---|---|
| `GET /api/surveillance/regions.json` | `GET /api/organisationUnits.json?filter=level:eq:3` |
| `GET /api/surveillance/facilities.json` | `GET /api/organisationUnits.json?filter=level:eq:5` |
| `GET /api/surveillance/cases.json` | `GET /api/dataValueSets.json?dataSet=...&period=...&orgUnit=...` |
| `GET /api/surveillance/trends.json` | `GET /api/analytics.json?dimension=dx:<indicator>&dimension=pe:<periods>&dimension=ou:<orgUnits>` |
| `GET /api/surveillance/analyze.json` | Not a native DHIS2 endpoint — this is the AI/analytics layer the mobile app calls, which in production would call DHIS2 Analytics + a separate ML/LLM service |

## Notes

- This module returns plain JSON shaped for the mobile app's three inputs
  (disease, time range, region) rather than DHIS2's raw `dataValueSets`/
  `analytics` response format, since the mobile app's real need is
  pre-aggregated insight, not raw DHIS2 payloads.
- If you later connect a real DHIS2 instance, the cleanest integration point
  is to replace `data/loadSurveillance.js` with a module that calls the
  DHIS2 Analytics API instead of reading the CSVs, keeping the same
  `loadAll()`/route contract.
