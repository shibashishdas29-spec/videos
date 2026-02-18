const API_BASE = "http://localhost:4000/api";

const uploadForm = document.getElementById("upload-form");
const reportForm = document.getElementById("report-form");
const simulateBtn = document.getElementById("simulate-btn");
const analysisResult = document.getElementById("analysis-result");
const reportResult = document.getElementById("report-result");
const summaryTableBody = document.querySelector("#summary-table tbody");

let trendChart;
let severityChart;

const showResult = (el, html) => {
  el.innerHTML = html;
  el.classList.remove("hidden");
};

const toPercent = (value) => `${(value * 100).toFixed(1)}%`;

async function handleUpload(event) {
  event.preventDefault();
  const formData = new FormData(uploadForm);

  try {
    const response = await fetch(`${API_BASE}/detection/analyze`, { method: "POST", body: formData });
    if (!response.ok) throw new Error("Upload analysis failed");
    const result = await response.json();

    showResult(
      analysisResult,
      `<h3>Analysis Complete</h3>
      <p><strong>Detected:</strong> ${result.accidentDetected ? "Collision Risk" : "No Major Incident"}</p>
      <p><strong>Severity:</strong> ${result.severity}</p>
      <p><strong>Objects:</strong> ${result.detectedObjects.join(", ")}</p>
      <p><strong>Damage Class:</strong> ${result.damageClass}</p>
      <p><strong>Recommendation:</strong> ${result.recommendedAction}</p>`
    );

    await loadDashboard();
  } catch (error) {
    showResult(analysisResult, `<p>Failed to analyze footage. Ensure backend + python services are running.</p>`);
  }
}

async function runSimulation() {
  try {
    const response = await fetch(`${API_BASE}/detection/simulate`, { method: "POST" });
    if (!response.ok) throw new Error("Simulation failed");
    const result = await response.json();
    showResult(
      analysisResult,
      `<h3>Simulation Feed Processed</h3>
      <p><strong>Record:</strong> ${result.recordId}</p>
      <p><strong>Location:</strong> ${result.location}</p>
      <p><strong>Severity:</strong> ${result.severity}</p>
      <p><strong>Survival Rate:</strong> ${toPercent(result.survivalRate)}</p>`
    );
    await loadDashboard();
  } catch (error) {
    showResult(analysisResult, "<p>Simulation feed could not be processed.</p>");
  }
}

async function handleReport(event) {
  event.preventDefault();
  const latest = await fetch(`${API_BASE}/reports/latest`).then((res) => res.json());
  const payload = {
    ...Object.fromEntries(new FormData(reportForm)),
    incidentId: latest?.id || null,
  };

  const response = await fetch(`${API_BASE}/alerts/dispatch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();

  showResult(
    reportResult,
    `<h3>Alert Generated</h3>
    <p><strong>Reference:</strong> ${result.reference}</p>
    <p><strong>Status:</strong> ${result.status}</p>
    <p><strong>Authority:</strong> ${result.department}</p>
    <p><strong>Summary:</strong> ${result.reviewSummary}</p>`
  );

  await loadDashboard();
}

function renderCharts(data) {
  const trendCtx = document.getElementById("accidentTrendChart");
  const severityCtx = document.getElementById("severityChart");

  const labels = data.map((row) => new Date(row.timestamp).toLocaleDateString());
  const survivalRates = data.map((row) => (row.survivalRate * 100).toFixed(1));
  const severityCounts = ["low", "medium", "high", "critical"].map(
    (level) => data.filter((r) => r.severity === level).length
  );

  if (trendChart) trendChart.destroy();
  if (severityChart) severityChart.destroy();

  trendChart = new Chart(trendCtx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Survival Rate %",
          data: survivalRates,
          borderColor: "#39c4a7",
          backgroundColor: "rgba(57, 196, 167, 0.2)",
          fill: true,
          tension: 0.35,
        },
      ],
    },
    options: { responsive: true, plugins: { legend: { labels: { color: "#d8dee8" } } } },
  });

  severityChart = new Chart(severityCtx, {
    type: "bar",
    data: {
      labels: ["Low", "Medium", "High", "Critical"],
      datasets: [
        {
          label: "Accident Severity Count",
          data: severityCounts,
          backgroundColor: ["#4c84ff", "#3bb9d5", "#ffae42", "#ff6a7c"],
        },
      ],
    },
    options: { responsive: true, plugins: { legend: { labels: { color: "#d8dee8" } } } },
  });
}

function renderTable(data) {
  summaryTableBody.innerHTML = data
    .slice()
    .reverse()
    .map(
      (row) => `
        <tr>
          <td>${new Date(row.timestamp).toLocaleString()}</td>
          <td>${row.location}</td>
          <td>${row.severity}</td>
          <td>${toPercent(row.survivalRate)}</td>
          <td>${row.speedAlert ? "⚠️ High" : "✅ Normal"}</td>
          <td><a class="video-link" href="${row.footageUrl}" target="_blank">view</a></td>
          <td>${row.observation}</td>
        </tr>
      `
    )
    .join("");
}

async function loadDashboard() {
  const response = await fetch(`${API_BASE}/reports`);
  const data = await response.json();
  renderCharts(data);
  renderTable(data);
}

uploadForm.addEventListener("submit", handleUpload);
reportForm.addEventListener("submit", handleReport);
simulateBtn.addEventListener("click", runSimulation);

loadDashboard();
