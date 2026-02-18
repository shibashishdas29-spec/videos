const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const { getSimulationResult } = require("../utils/sampleSimulation");

function analyzeWithPython(videoPath) {
  return new Promise((resolve) => {
    const script = process.env.PYTHON_ANALYZER_PATH || "../backend-python/analyze_video.py";
    const outputPath = path.join(__dirname, "../../reports", `${Date.now()}-analysis.json`);

    execFile(
      "python3",
      [script, "--input", videoPath, "--output", outputPath],
      { cwd: path.join(__dirname, "../../") },
      (error, stdout) => {
        if (error) {
          console.warn("Python analyzer fallback:", error.message);
          resolve(getSimulationResult());
          return;
        }

        try {
          const json = fs.readFileSync(outputPath, "utf8");
          resolve(JSON.parse(json));
        } catch (_e) {
          if (stdout) {
            try {
              resolve(JSON.parse(stdout));
              return;
            } catch (_jsonErr) {
              resolve(getSimulationResult());
              return;
            }
          }
          resolve(getSimulationResult());
        }
      }
    );
  });
}

module.exports = { analyzeWithPython };
