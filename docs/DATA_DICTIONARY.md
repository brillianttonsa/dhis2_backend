# Data Dictionary — Disease Surveillance Module

All four CSVs live in `data/`. They are synthetic/mock, generated to look and
behave like real DHIS2 disease-surveillance exports for Tanzania.

## 1. `disease_cases.csv` (100,000 rows)

One row = one facility's report of one disease for one epidemiological week.

| Field | Type | Description |
|---|---|---|
| `event_id` | string | Unique report ID (`EVT0000001`) |
| `report_date` | date | Date the report was submitted (may lag the period end — simulates delayed submission) |
| `disease_name` | string | One of the 10 tracked diseases |
| `disease_category` | string | Epidemiological category (Vector-borne, Waterborne, Respiratory, etc.) |
| `age_group` | string | `<5`, `5-14`, `15-24`, `25-44`, `45-64`, `65+` |
| `gender` | string | `Male` / `Female` |
| `patient_count` | int | Total patients seen for this disease in this report |
| `confirmed_cases` | int | Lab/clinically confirmed cases |
| `suspected_cases` | int | Suspected but unconfirmed cases |
| `deaths` | int | Deaths among confirmed cases |
| `recovered_cases` | int | Recovered cases |
| `health_facility` | string | Reporting facility name |
| `facility_type` | string | Dispensary / Health Center / Hospital |
| `district` | string | District of the reporting facility |
| `region` | string | Region of the reporting facility |
| `country` | string | Always `Tanzania` |
| `reporting_period` | string | ISO week, e.g. `2026-W15` |
| `rainfall_mm` | float | Simulated weekly rainfall for the region |
| `temperature_celsius` | float | Simulated average weekly temperature |

**Known injected data-quality issues** (intentional, to mimic real reporting):
- ~1.5% of rows have a wrong `district` for their region (data-entry error)
- ~2% of rows have a `patient_count` inconsistent with confirmed + suspected
- ~1% of reports are duplicated with a new `event_id`
- Some facility/disease/week combinations are simply missing (non-reporting)
- `report_date` is often several days after the reporting week ends (delay)

## 2. `regions.csv` (Tanzania administrative hierarchy)

| Field | Type | Description |
|---|---|---|
| `region_id` | string | `RG01`…`RG10` |
| `region_name` | string | e.g. `Dar es Salaam` |
| `district_name` | string | District within the region |
| `ward_name` | string | Ward within the district |
| `population` | int | Estimated ward population |
| `urban_rural_classification` | string | `Urban` / `Rural` |

## 3. `facilities.csv` (291 facilities)

| Field | Type | Description |
|---|---|---|
| `facility_id` | string | `FAC0001`… |
| `facility_name` | string | |
| `facility_level` | string | Dispensary / Health Center / Hospital |
| `district` | string | |
| `region` | string | |
| `ownership` | string | Government / Private / NGO |
| `latitude` | float | |
| `longitude` | float | |

## 4. `disease_trends.csv` (precomputed weekly + monthly aggregates)

| Field | Type | Description |
|---|---|---|
| `disease_name` | string | |
| `period_type` | string | `Weekly` / `Monthly` |
| `period_start` / `period_end` | date | |
| `region` | string | |
| `total_cases` | int | Sum of `patient_count` for the period |
| `new_cases` | int | Same as `total_cases` (each period's cases are treated as new) |
| `growth_rate_percentage` | float | % change vs. the previous equivalent period |
| `mortality_rate` | float | Deaths / total cases, as a % |
| `incidence_rate_per_100000` | float | Total cases per 100,000 regional population |
