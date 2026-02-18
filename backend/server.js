import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import detectionRoutes from "./routes/detection.js";
import reportsRoutes from "./routes/reports.js";
import alertRoutes from "./routes/alerts.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use("/api/detection", detectionRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/alerts", alertRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "accident-prevention-backend" });
});

await fs.mkdir(path.resolve("backend/data/uploads"), { recursive: true });

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
