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
