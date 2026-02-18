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
