# DHIS2 Mock Backend

Very small Express (plain JS) server that serves the `dashboards.json` data
through endpoints shaped like the ones `HomeController` already calls.

## Setup

```bash
npm install
npm start
```

Server runs on `http://localhost:3000` by default (set `PORT` env var to change it).

## Auth

Uses the same Basic Auth credentials already hardcoded in the Flutter app:

- username: `admin`
- password: `district`

## Endpoints

| Method | Path                              | Description                                   |
|--------|-----------------------------------|------------------------------------------------|
| GET    | `/api/dashboards.json`            | List of dashboards (summary)                   |
| GET    | `/api/dashboards/:id.json`        | Full dashboard, including its visualizations    |
| GET    | `/api/visualizations/:id.json`    | Single visualization, includes `href` for analytics |
| GET    | `/api/analytics/:id.json`         | Analytics/data payload for a visualization      |
| GET    | `/api/organization.json`          | Organization metadata                           |

## Using it from the Flutter app

Just point `baseUrl` in `HomeController` at this server instead of the DHIS2
demo instance:

```dart
final String baseUrl = "http://localhost:3000";
```

Everything else (`getDashboard`, `getVisualization`, `getAnalytics`,
`fetchDashboards`, `fetchDashboardItems`) works without further changes since
the response shapes and auth header match.

## Data

`data/dashboards.json` is the exact file you uploaded — edit it directly to
change what the server returns.

---

## Disease Surveillance module (`/api/surveillance`)

A second, independent module mocking an AI-driven DHIS2 disease-surveillance
analytics platform for Tanzania. Same Basic Auth as above.

100,000 synthetic case reports across 10 diseases, 10 regions/their
districts, 291 facilities, and 2 years of weekly data — with realistic
seasonal malaria/cholera/typhoid spikes during the rainy seasons, cholera
outbreak clusters in dense/coastal regions, random cross-disease spikes,
missing reports, delayed submissions, and data-entry errors (duplicates,
wrong districts, inconsistent counts) baked in.

| Method | Path | Description |
|---|---|---|
| GET | `/api/surveillance/diseases.json` | List of tracked diseases + categories |
| GET | `/api/surveillance/regions.json` | Tanzania region/district/ward reference data |
| GET | `/api/surveillance/facilities.json?region=&district=` | Health facilities |
| GET | `/api/surveillance/cases.json?disease=&region=&district=&from=&to=&limit=&offset=` | Paginated raw case reports |
| GET | `/api/surveillance/trends.json?disease=&region=&periodType=Weekly\|Monthly` | Precomputed aggregated trends |
| GET | `/api/surveillance/analyze.json?disease=&region=&timeRange=` | The main AI-analytics-style endpoint |

`analyze.json` takes the same three inputs the mobile app sends — **disease
name**, **time range** (`week`, `2weeks`, `1month`, `6months`, `1year`,
`2years`), and **region** (or `All`/`All Tanzania`) — and returns total
cases, trend direction, previous-period comparison, highest-affected
districts (or region comparison when scanning all of Tanzania), an
outbreak warning flag, mortality analysis, recommended investigation
areas, historical outbreak periods, seasonal pattern, and a simple forward
risk signal.

It's rule-based (deterministic aggregation over the mock data), not a real
ML/LLM model — see `docs/AI_ANALYSIS_EXAMPLES.md` for how its output maps to
the narrative-style answers the spec describes, and how you'd wire it into
an actual LLM call.

See also:
- `docs/DATA_DICTIONARY.md` — every field in the 4 CSVs
- `docs/DHIS2_METADATA_MAPPING.md` — how the mock fields map to real DHIS2 metadata
- `docs/SAMPLE_API_RESPONSES.md` — real captured responses
- `docs/AI_ANALYSIS_EXAMPLES.md` — the two example queries from the spec, worked through
