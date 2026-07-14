# Sample API Responses

Actual responses captured from this backend (trimmed for length where noted).

## `GET /api/surveillance/diseases.json`

```json
{
  "diseases": [
    { "disease_name": "Malaria", "disease_category": "Vector-borne" },
    { "disease_name": "Cholera", "disease_category": "Waterborne" },
    { "disease_name": "Dengue", "disease_category": "Vector-borne" },
    { "disease_name": "Tuberculosis", "disease_category": "Airborne / Chronic" },
    { "disease_name": "Pneumonia", "disease_category": "Respiratory" },
    { "disease_name": "Measles", "disease_category": "Vaccine-preventable" },
    { "disease_name": "COVID-19", "disease_category": "Respiratory / Viral" },
    { "disease_name": "Typhoid", "disease_category": "Waterborne" },
    { "disease_name": "HIV", "disease_category": "Bloodborne / Chronic" },
    { "disease_name": "Diarrhea", "disease_category": "Waterborne" }
  ]
}
```

## `GET /api/surveillance/analyze.json?disease=Malaria&timeRange=6months&region=Dar es Salaam`

```json
{
  "query": { "disease": "Malaria", "region": "Dar es Salaam", "timeRange": "6months", "rangeDays": 182 },
  "period": {
    "current_start": "2026-02-02", "current_end": "2026-08-03",
    "previous_start": "2025-08-04", "previous_end": "2026-02-02"
  },
  "total_cases": 20763,
  "previous_period_cases": 21287,
  "trend_direction": "Stable",
  "growth_rate_percentage": -2.46,
  "highest_affected_districts": [
    { "district": "Kigamboni", "patient_count": 5890 },
    { "district": "Temeke", "patient_count": 4157 },
    { "district": "Ubungo", "patient_count": 4146 },
    { "district": "Kinondoni", "patient_count": 3313 },
    { "district": "Ilala", "patient_count": 3257 }
  ],
  "region_comparison": null,
  "outbreak_warning": false,
  "mortality_analysis": {
    "total_deaths": 61,
    "total_confirmed_cases": 15075,
    "mortality_rate_percentage": 0.4
  },
  "recommended_investigation_areas": [
    { "district": "Kigamboni", "current_cases": 5890, "previous_cases": 4933, "growth_rate_percentage": 19.4 },
    { "district": "Temeke", "current_cases": 4157, "previous_cases": 3808, "growth_rate_percentage": 9.16 },
    { "district": "Kinondoni", "current_cases": 3313, "previous_cases": 3240, "growth_rate_percentage": 2.25 }
  ],
  "historical_outbreak_periods": [
    { "region": "Dar es Salaam", "period_start": "2025-01-13", "period_end": "2025-01-19", "total_cases": 962, "growth_rate_percentage": 257.62 },
    { "region": "Dar es Salaam", "period_start": "2026-02-16", "period_end": "2026-02-22", "total_cases": 910, "growth_rate_percentage": 246.01 }
  ],
  "seasonal_pattern": [
    { "month": "Jan", "average_cases_per_report": 82.74 },
    { "month": "Feb", "average_cases_per_report": 72.64 },
    { "month": "Mar", "average_cases_per_report": 106.35 },
    { "month": "Apr", "average_cases_per_report": 129.76 },
    { "month": "May", "average_cases_per_report": 126.43 },
    { "month": "Jun", "average_cases_per_report": 76.93 }
  ],
  "peak_months": ["Apr", "May", "Mar"],
  "risk_prediction": "No immediate elevated risk detected from current trend"
}
```

Note `peak_months` correctly surfaces March–May — Tanzania's long rains, when
malaria transmission peaks — because that seasonality was built into the
data generator.

## `GET /api/surveillance/analyze.json?disease=Cholera&timeRange=2years&region=All Tanzania`

```json
{
  "query": { "disease": "Cholera", "region": "All Tanzania", "timeRange": "2years", "rangeDays": 730 },
  "total_cases": 29185,
  "trend_direction": "Increasing",
  "region_comparison": [
    { "region": "Dar es Salaam", "patient_count": 6649 },
    { "region": "Zanzibar", "patient_count": 4312 },
    { "region": "Mwanza", "patient_count": 3890 }
  ],
  "outbreak_warning": true
}
```

`region_comparison` is only populated when `region` is `All`/`All Tanzania` —
it shows which regions carry the highest burden, per the "2 years, all
Tanzania" example in the spec. Dar es Salaam, Zanzibar and Mwanza lead
because the generator seeds cholera outbreaks in those denser,
coastal/poor-sanitation regions.

## `GET /api/surveillance/trends.json?disease=Cholera&periodType=Monthly` (truncated)

```json
{
  "trends": [
    { "disease_name": "Cholera", "period_type": "Monthly", "period_start": "2024-07-01", "period_end": "2024-07-31", "region": "Arusha", "total_cases": 24, "new_cases": 24, "growth_rate_percentage": 0, "mortality_rate": 0, "incidence_rate_per_100000": 1.2 },
    { "disease_name": "Cholera", "period_type": "Monthly", "period_start": "2024-08-01", "period_end": "2024-08-31", "region": "Arusha", "total_cases": 73, "new_cases": 73, "growth_rate_percentage": 204.17, "mortality_rate": 1.37, "incidence_rate_per_100000": 3.65 }
  ]
}
```
