require("dotenv").config();
const express = require("express");
const pool = require("./config/database");
const employeeRoutes = require("./routes/employees");

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "UP", service: "employee-management-api" });
});

app.get("/api/health/ready", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "READY", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "NOT_READY", database: "unavailable" });
  }
});

app.use("/api/employees", employeeRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((error, req, res, next) => {
  console.error("Request error:", error.message);
  res.status(500).json({ message: "Internal server error." });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`Employee API listening on port ${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
