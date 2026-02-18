import express from "express";
import multer from "multer";
import fetch from "node-fetch";
import { v4 as uuidv4 } from "uuid";
import { addReport } from "../services/reportStore.js";

const router = express.Router();
const upload = multer({ dest: "backend/data/uploads/" });

router.post("/analyze", upload.single("video"), async (req, res) => {
  const { location, avgSpeed, cameraSource } = req.body;
  const videoPath = req.file?.path;

  try {
    const analyzerResponse = await fetch(process.env.PYTHON_ANALYZER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoPath, location, avgSpeed: Number(avgSpeed), cameraSource }),
    });
    const analysis = await analyzerResponse.json();

    const report = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      location,
      severity: analysis.severity,
      damageClass: analysis.damageClass,
      survivalRate: analysis.survivalRate,
      speedAlert: Number(avgSpeed) > 70,
      footageUrl: analysis.footageUrl,
      observation: analysis.observation,
      detectedObjects: analysis.detectedObjects,
      recommendedAction: analysis.recommendedAction,
    };

    await addReport(report);
    res.json({ ...analysis, reportId: report.id });
  } catch (error) {
    res.status(500).json({ message: "Analysis service unavailable", error: error.message });
  }
});

router.post("/simulate", async (_req, res) => {
  const analyzerResponse = await fetch(`${process.env.PYTHON_ANALYZER_URL.replace("/analyze", "/simulate")}`, { method: "POST" });
  const simulation = await analyzerResponse.json();

  const report = {
    id: uuidv4(),
    timestamp: simulation.timestamp,
    location: simulation.location,
    severity: simulation.severity,
    damageClass: simulation.damageClass,
    survivalRate: simulation.survivalRate,
    speedAlert: simulation.speedAlert,
    footageUrl: simulation.footageUrl,
    observation: simulation.observation,
    detectedObjects: simulation.detectedObjects,
    recommendedAction: simulation.recommendedAction,
  };

  await addReport(report);
  res.json({ ...simulation, recordId: report.id });
});

export default router;
