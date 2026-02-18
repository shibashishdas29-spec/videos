function getSimulationResult() {
  const scenarios = [
    {
      collisionProbability: 84,
      estimatedSpeedKmh: 76,
      damageSeverity: "High",
      detectedObjects: ["car", "truck", "person"],
      riskLevel: "Critical",
      survivalRatePercent: 61,
      observation: "High-speed impact near pedestrian zone.",
    },
    {
      collisionProbability: 52,
      estimatedSpeedKmh: 44,
      damageSeverity: "Moderate",
      detectedObjects: ["car", "motorcycle"],
      riskLevel: "Elevated",
      survivalRatePercent: 78,
      observation: "Possible lane-cut collision scenario.",
    }
  ];

  return scenarios[Math.floor(Math.random() * scenarios.length)];
}

module.exports = { getSimulationResult };
