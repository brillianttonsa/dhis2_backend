const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const surveillanceRouter = require("./routes/surveillance");

const app = express();
const PORT = process.env.PORT || 3000;

// Same credentials the Flutter app already sends via Basic Auth
const USERNAME = "admin";
const PASSWORD = "district";

const dataPath = path.join(__dirname, "data", "dashboards.json");
const db = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

app.use(cors());
app.use(express.json());

// ---- Basic Auth middleware (matches the headers already sent by HomeController) ----
function basicAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const expected =
    "Basic " + Buffer.from(`${USERNAME}:${PASSWORD}`).toString("base64");

  if (header !== expected) {
    res.set("WWW-Authenticate", "Basic");
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

app.use("/api", basicAuth);

// ---- Helpers ----
function findVisualization(vizId) {
  for (const dashboard of db.dashboards) {
    const viz = dashboard.visualizations.find((v) => v.id === vizId);
    if (viz) return viz;
  }
  return null;
}

// ---- Routes ----

// GET /api/dashboards.json -> list of dashboards (summary, no nested visualizations)
app.get("/api/dashboards.json", (req, res) => {
  const dashboards = db.dashboards.map((d) => ({
    id: d.id,
    code: d.code,
    name: d.name,
    displayName: d.name, // alias so existing Dart code (uses displayName) keeps working
    description: d.description,
    icon: d.icon,
    color: d.color,
    category: d.category,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
    owner: d.owner,
    visualizationCount: d.visualizationCount,
  }));

  res.json({ dashboards });
});

// GET /api/dashboards/:id.json -> full dashboard, including its visualizations
app.get("/api/dashboards/:id.json", (req, res) => {
  const dashboard = db.dashboards.find((d) => d.id === req.params.id);
  if (!dashboard) {
    return res.status(404).json({ message: "Dashboard not found" });
  }

  // dashboardItems mirrors DHIS2's shape so loadDashboardData() keeps working unchanged
  const dashboardItems = dashboard.visualizations.map((v) => ({
    visualization: { id: v.id },
  }));

  res.json({ ...dashboard, dashboardItems });
});

// GET /api/visualizations/:id.json -> single visualization (with an href for analytics)
app.get("/api/visualizations/:id.json", (req, res) => {
  const viz = findVisualization(req.params.id);
  if (!viz) {
    return res.status(404).json({ message: "Visualization not found" });
  }

  res.json({ ...viz, href: `${req.protocol}://${req.get("host")}/api/analytics/${viz.id}.json` });
});

// GET /api/analytics/:id.json -> the analytics payload for a visualization
app.get("/api/analytics/:id.json", (req, res) => {
  const viz = findVisualization(req.params.id);
  if (!viz) {
    return res.status(404).json({ message: "Analytics not found" });
  }

  res.json(viz.data);
});

// GET /api/organization.json -> organization metadata
app.get("/api/organization.json", (req, res) => {
  res.json(db.organization);
});

// ---- Disease Surveillance module (mocked DHIS2-style analytics data) ----
app.use("/api/surveillance", surveillanceRouter);

app.listen(PORT, () => {
  console.log(`DHIS2 mock backend running on http://localhost:${PORT}`);
});
