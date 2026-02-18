const { v4: uuidv4 } = require("uuid");
const Report = require("../models/reportModel");
const { getPgPool } = require("../config/db");

async function createReport(req, res) {
  const { location, authorityContact, measuresTaken, analysis } = req.body;
  if (!location || !authorityContact || !analysis) {
    return res.status(400).json({ error: "location, authorityContact and analysis are required" });
  }

  const payload = {
    reportId: uuidv4(),
    location,
    authorityContact,
    measuresTaken,
    analysis,
    timestamp: new Date().toISOString(),
    footageRef: analysis.footageRef || "user-uploaded",
  };

  try {
    await Report.create(payload);
  } catch (e) {
    console.warn("Mongo save skipped:", e.message);
  }

  const pg = getPgPool();
  if (pg) {
    try {
      await pg.query(
        `INSERT INTO accident_reports (report_id, location, authority_contact, measures_taken, severity, survival_rate, report_time)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          payload.reportId,
          payload.location,
          payload.authorityContact,
          payload.measuresTaken || null,
          payload.analysis.damageSeverity,
          payload.analysis.survivalRatePercent,
          payload.timestamp,
        ]
      );
    } catch (e) {
      console.warn("PostgreSQL save skipped:", e.message);
    }
  }

  return res.status(201).json(payload);
}

module.exports = { createReport };
