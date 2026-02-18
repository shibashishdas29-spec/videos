const { analyzeWithPython } = require("../services/analyzerService");
const { getSimulationResult } = require("../utils/sampleSimulation");

async function detectAccident(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: "video file is required" });
  }

  const result = await analyzeWithPython(req.file.path);
  return res.json(result);
}

function getSimulation(_req, res) {
  return res.json(getSimulationResult());
}

module.exports = { detectAccident, getSimulation };
