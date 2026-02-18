const { Pool } = require('pg');
const { MongoClient } = require('mongodb');

const postgresEnabled = process.env.POSTGRES_URL;
const mongoEnabled = process.env.MONGO_URL;

let pgPool;
let mongoClient;
let mongoCollection;

async function initDatabases() {
  if (postgresEnabled) {
    pgPool = new Pool({ connectionString: postgresEnabled });
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS accident_reports (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        location TEXT,
        created_at TIMESTAMP NOT NULL,
        severity_score REAL,
        damage_class TEXT,
        alerts JSONB,
        preventive_measures JSONB,
        remedial_measures JSONB,
        survival_probability REAL,
        analysis JSONB
      );
    `);
  }

  if (mongoEnabled) {
    mongoClient = new MongoClient(mongoEnabled);
    await mongoClient.connect();
    const db = mongoClient.db(process.env.MONGO_DB || 'accident_prevention');
    mongoCollection = db.collection('accident_reports');
    await mongoCollection.createIndex({ id: 1 }, { unique: true });
  }
}

async function saveReport(report) {
  if (pgPool) {
    await pgPool.query(
      `INSERT INTO accident_reports
      (id, filename, location, created_at, severity_score, damage_class, alerts,
       preventive_measures, remedial_measures, survival_probability, analysis)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT (id) DO UPDATE SET
      filename = EXCLUDED.filename,
      location = EXCLUDED.location,
      created_at = EXCLUDED.created_at,
      severity_score = EXCLUDED.severity_score,
      damage_class = EXCLUDED.damage_class,
      alerts = EXCLUDED.alerts,
      preventive_measures = EXCLUDED.preventive_measures,
      remedial_measures = EXCLUDED.remedial_measures,
      survival_probability = EXCLUDED.survival_probability,
      analysis = EXCLUDED.analysis;`,
      [
        report.id,
        report.filename,
        report.location,
        report.timestamp,
        report.severityScore,
        report.damageClass,
        JSON.stringify(report.alerts),
        JSON.stringify(report.preventiveMeasures),
        JSON.stringify(report.remedialMeasures),
        report.survivalProbability,
        JSON.stringify(report.analysis)
      ]
    );
  }

  if (mongoCollection) {
    await mongoCollection.updateOne(
      { id: report.id },
      { $set: report },
      { upsert: true }
    );
  }
}

async function closeDatabases() {
  if (pgPool) {
    await pgPool.end();
  }
  if (mongoClient) {
    await mongoClient.close();
  }
}

module.exports = {
  initDatabases,
  saveReport,
  closeDatabases
};
