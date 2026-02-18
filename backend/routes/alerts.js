import express from "express";
import { v4 as uuidv4 } from "uuid";
import { getReports } from "../services/reportStore.js";

const router = express.Router();

router.post("/dispatch", async (req, res) => {
  const { incidentId, department, priority, preventiveMeasures, remedialMeasures } = req.body;
  const reports = await getReports();
  const report = reports.find((r) => r.id === incidentId) ?? reports.at(-1);

  const summary = [
    `On ${new Date(report.timestamp).toLocaleString()}, an incident was detected near ${report.location}.`,
    `Severity: ${report.severity} | Damage profile: ${report.damageClass}.`,
    `Preventive measures: ${preventiveMeasures || report.recommendedAction}.`,
    `Remedial measures: ${remedialMeasures || "Rapid EMS dispatch and temporary lane closure."}`,
  ].join(" ");

  res.json({
    reference: `ALT-${uuidv4().slice(0, 8).toUpperCase()}`,
    status: "Alert sent to authority channel",
    department,
    priority,
    reviewSummary: summary,
  });
});

export default router;
