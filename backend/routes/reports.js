import express from "express";
import { getReports } from "../services/reportStore.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  const reports = await getReports();
  res.json(reports);
});

router.get("/latest", async (_req, res) => {
  const reports = await getReports();
  res.json(reports.at(-1) || null);
});

export default router;
