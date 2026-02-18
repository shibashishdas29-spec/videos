const API_BASE = "http://localhost:5000/api";
let lastAnalysis = null;
const observations = [];

const uploadForm = document.getElementById("uploadForm");
const reportForm = document.getElementById("reportForm");
const loadSampleBtn = document.getElementById("loadSample");
const analysisOutput = document.getElementById("analysisOutput");
const latestSummary = document.getElementById("latestSummary");
const tableBody = document.querySelector("#observationsTable tbody");

function renderMetrics(analysis) {
  analysisOutput.innerHTML = "";
  const metrics = [
    ["Collision Probability", `${analysis.collisionProbability}%`],
    ["Estimated Speed", `${analysis.estimatedSpeedKmh} km/h`],
    ["Damage Severity", analysis.damageSeverity],
    ["Detected Objects", analysis.detectedObjects.join(", ") || "None"],
    ["Risk Level", analysis.riskLevel],
  ];

  metrics.forEach(([label, value]) => {
    const node = document.createElement("article");
    node.className = "metric";
    node.innerHTML = `<small>${label}</small><strong>${value}</strong>`;
    analysisOutput.appendChild(node);
  });
}

async function analyzeVideo(file) {
  const formData = new FormData();
  formData.append("video", file);

  const res = await fetch(`${API_BASE}/detect`, { method: "POST", body: formData });
  if (!res.ok) throw new Error("Detection failed");

  lastAnalysis = await res.json();
  renderMetrics(lastAnalysis);
}

uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const file = document.getElementById("videoInput").files[0];
  if (!file) return alert("Please choose a video first.");

  try {
    await analyzeVideo(file);
  } catch (err) {
    alert(`Could not analyze video: ${err.message}`);
  }
});

loadSampleBtn.addEventListener("click", async () => {
  const res = await fetch(`${API_BASE}/simulate`);
  const data = await res.json();
  lastAnalysis = data;
  renderMetrics(data);
});

reportForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!lastAnalysis) return alert("Analyze footage before creating report.");

  const payload = {
    location: document.getElementById("location").value,
    authorityContact: document.getElementById("authority").value,
    measuresTaken: document.getElementById("measures").value,
    analysis: lastAnalysis,
  };

  const res = await fetch(`${API_BASE}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const summary = await res.json();

  latestSummary.innerHTML = `
    <h4>Latest Accident Review</h4>
    <p><strong>Date:</strong> ${new Date(summary.timestamp).toLocaleString()}</p>
    <p><strong>Place:</strong> ${summary.location}</p>
    <p><strong>Severity:</strong> ${summary.analysis.damageSeverity}</p>
    <p><strong>Actions:</strong> ${summary.measuresTaken || "Not specified"}</p>
    <p><strong>Footage:</strong> ${summary.footageRef || "Uploaded by user"}</p>
  `;

  observations.push(summary);
  updateChartsAndTable();
});

const trendCtx = document.getElementById("accidentTrend");
const survivalCtx = document.getElementById("survivalChart");

const trendChart = new Chart(trendCtx, {
  type: "line",
  data: { labels: [], datasets: [{ label: "Accidents", data: [], borderColor: "#7cc7ff" }] },
});

const survivalChart = new Chart(survivalCtx, {
  type: "bar",
  data: {
    labels: ["Survival %"],
    datasets: [{ label: "Estimated Survival Rate", data: [0], backgroundColor: "#58d68d" }],
  },
});

function updateChartsAndTable() {
  trendChart.data.labels = observations.map((_, i) => `Case ${i + 1}`);
  trendChart.data.datasets[0].data = observations.map((o) => o.analysis.collisionProbability);
  trendChart.update();

  const survival = observations.length
    ? Math.round(
        observations.reduce((acc, item) => acc + item.analysis.survivalRatePercent, 0) /
          observations.length
      )
    : 0;
  survivalChart.data.datasets[0].data = [survival];
  survivalChart.update();

  tableBody.innerHTML = observations
    .map(
      (o) => `
      <tr>
        <td>${new Date(o.timestamp).toLocaleDateString()}</td>
        <td>${o.location}</td>
        <td>${o.analysis.damageSeverity}</td>
        <td>${o.analysis.survivalRatePercent}%</td>
        <td>${o.analysis.observation}</td>
      </tr>`
    )
    .join("");
}
