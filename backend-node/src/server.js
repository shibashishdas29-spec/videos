const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
require('dotenv').config();

const { initDatabases, saveReport, closeDatabases } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000/analyze';

const reportsInMemory = [];

const uploadsDir = path.join(__dirname, '..', 'uploads');
const reportsDir = path.join(__dirname, '..', 'reports');
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(reportsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed.'));
    }
  }
});

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));
app.use('/reports', express.static(reportsDir));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'accident-prevention-api' });
});

app.post('/api/analyze', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Video file is required.' });
    }

    const location = req.body.location || 'Unknown Location';
    const speedLimit = Number(req.body.speedLimit || 60);
    const sourceType = req.body.sourceType || 'CCTV Feed';

    const mlResponse = await axios.post(
      ML_SERVICE_URL,
      {
        videoPath: req.file.path,
        location,
        speedLimit,
        sourceType
      },
      { timeout: 120000 }
    );

    const analysis = mlResponse.data;
    const now = new Date().toISOString();

    const report = {
      id: `AR-${Date.now()}`,
      filename: req.file.filename,
      location,
      timestamp: now,
      sourceType,
      speedLimit,
      analysis,
      severityScore: analysis.severityScore,
      damageClass: analysis.damageClass,
      alerts: analysis.alerts,
      preventiveMeasures: analysis.preventiveMeasures,
      remedialMeasures: analysis.remedialMeasures,
      survivalProbability: analysis.survivalProbability
    };

    reportsInMemory.unshift(report);

    await saveReport(report);

    const reportPath = path.join(reportsDir, `${report.id}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    return res.json({ report, reportFile: `/reports/${report.id}.json` });
  } catch (error) {
    return res.status(500).json({
      error: 'Analysis failed',
      details: error.response?.data || error.message
    });
  }
});

app.get('/api/reports', (_req, res) => {
  res.json({ reports: reportsInMemory });
});

app.get('/api/summary', (_req, res) => {
  const total = reportsInMemory.length;
  const severe = reportsInMemory.filter((r) => r.damageClass === 'Severe').length;
  const moderate = reportsInMemory.filter((r) => r.damageClass === 'Moderate').length;
  const minor = reportsInMemory.filter((r) => r.damageClass === 'Minor').length;

  const survivalAvg = total
    ? reportsInMemory.reduce((acc, r) => acc + (r.survivalProbability || 0), 0) / total
    : 0;

  res.json({
    totalReports: total,
    severityBreakdown: { severe, moderate, minor },
    survivalRateAverage: Number((survivalAvg * 100).toFixed(2)),
    authorityAlerted: reportsInMemory.filter((r) => r.alerts?.includes('Authority Dispatch')).length
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }

  return res.status(400).json({ error: err.message || 'Unexpected server error' });
});

const server = app.listen(PORT, async () => {
  await initDatabases().catch(() => {
    console.warn('Database init skipped or failed. Running with in-memory fallback.');
  });
  console.log(`API running at http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
  await closeDatabases();
  server.close(() => process.exit(0));
});
