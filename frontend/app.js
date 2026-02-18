const API_BASE = 'http://localhost:5000';

const form = document.getElementById('analysis-form');
const output = document.getElementById('analysis-output');
const tableBody = document.getElementById('report-table-body');
const summaryCards = document.getElementById('summary-cards');

let severityChart;
let survivalChart;

function damageBadgeClass(damage) {
  const d = (damage || '').toLowerCase();
  if (d.includes('severe')) return 'severe';
  if (d.includes('moderate')) return 'moderate';
  return 'minor';
}

async function loadSummary() {
  const [summaryRes, reportsRes] = await Promise.all([
    fetch(`${API_BASE}/api/summary`),
    fetch(`${API_BASE}/api/reports`)
  ]);

  const summary = await summaryRes.json();
  const reportsData = await reportsRes.json();
  const reports = reportsData.reports || [];

  renderSummaryCards(summary);
  renderReportsTable(reports);
  renderCharts(summary, reports);
}

function renderSummaryCards(summary) {
  summaryCards.innerHTML = `
    <article class="card"><div class="k">Total Reports</div><div class="v">${summary.totalReports || 0}</div></article>
    <article class="card"><div class="k">Authority Dispatches</div><div class="v">${summary.authorityAlerted || 0}</div></article>
    <article class="card"><div class="k">Avg. Survival Rate</div><div class="v">${summary.survivalRateAverage || 0}%</div></article>
    <article class="card"><div class="k">Severe Incidents</div><div class="v">${summary.severityBreakdown?.severe || 0}</div></article>
  `;
}

function renderReportsTable(reports) {
  tableBody.innerHTML = reports
    .map(
      (report) => `
      <tr>
        <td>${report.id}</td>
        <td>${new Date(report.timestamp).toLocaleString()}</td>
        <td>${report.location}</td>
        <td><span class="badge ${damageBadgeClass(report.damageClass)}">${report.damageClass}</span></td>
        <td>${(report.alerts || []).join(', ')}</td>
        <td>${Math.round((report.survivalProbability || 0) * 100)}%</td>
        <td><a href="${API_BASE}/uploads/${report.filename}" target="_blank" rel="noopener">Open</a></td>
      </tr>
    `
    )
    .join('');
}

function renderCharts(summary, reports) {
  const ctx1 = document.getElementById('severityChart');
  const ctx2 = document.getElementById('survivalChart');

  if (severityChart) severityChart.destroy();
  if (survivalChart) survivalChart.destroy();

  severityChart = new Chart(ctx1, {
    type: 'doughnut',
    data: {
      labels: ['Severe', 'Moderate', 'Minor'],
      datasets: [{
        data: [
          summary.severityBreakdown?.severe || 0,
          summary.severityBreakdown?.moderate || 0,
          summary.severityBreakdown?.minor || 0
        ],
        backgroundColor: ['#f07e7e', '#f2b36f', '#83c5a6']
      }]
    },
    options: {
      plugins: { legend: { labels: { color: '#cad0d8' } } }
    }
  });

  survivalChart = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: reports.map((r) => r.id).slice(0, 8),
      datasets: [{
        label: 'Survival Rate %',
        data: reports.map((r) => Math.round((r.survivalProbability || 0) * 100)).slice(0, 8),
        backgroundColor: '#55b8ff'
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { color: '#cad0d8' } },
        x: { ticks: { color: '#cad0d8' } }
      },
      plugins: { legend: { labels: { color: '#cad0d8' } } }
    }
  });
}

function renderAnalysis(report) {
  const a = report.analysis;
  output.classList.remove('hidden');
  output.innerHTML = `
    <h3>Accident Review Summary</h3>
    <p><strong>Date & Time:</strong> ${new Date(report.timestamp).toLocaleString()}</p>
    <p><strong>Place:</strong> ${report.location}</p>
    <p><strong>Damage Class:</strong> ${report.damageClass} (Severity ${report.severityScore})</p>
    <p><strong>Collision Events:</strong> ${a.collisionEvents} | <strong>Speed:</strong> ${a.estimatedAverageSpeed} km/h</p>
    <p><strong>Alerts Triggered:</strong> ${(report.alerts || []).join(', ')}</p>
    <p><strong>Preventive Measures:</strong> ${(report.preventiveMeasures || []).join(' • ')}</p>
    <p><strong>Remedial Measures:</strong> ${(report.remedialMeasures || []).join(' • ')}</p>
    <p><a href="${API_BASE}/uploads/${report.filename}" target="_blank" rel="noopener">Attached footage</a></p>
  `;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const videoFile = document.getElementById('videoInput').files[0];
  if (!videoFile) return;

  const formData = new FormData();
  formData.append('video', videoFile);
  formData.append('location', document.getElementById('location').value);
  formData.append('speedLimit', document.getElementById('speedLimit').value);
  formData.append('sourceType', document.getElementById('sourceType').value);

  output.classList.remove('hidden');
  output.innerHTML = '<p>Analyzing video feed with YOLO + OpenCV... please wait.</p>';

  try {
    const response = await fetch(`${API_BASE}/api/analyze`, { method: 'POST', body: formData });
    const data = await response.json();

    if (!response.ok) {
      output.innerHTML = `<p>Analysis failed: ${data.error || 'Unknown error'}</p>`;
      return;
    }

    renderAnalysis(data.report);
    await loadSummary();
  } catch (error) {
    output.innerHTML = `<p>Network or backend error: ${error.message}</p>`;
  }
});

loadSummary().catch(() => {
  summaryCards.innerHTML = '<article class="card"><div class="k">API Status</div><div class="v">Offline</div></article>';
});
