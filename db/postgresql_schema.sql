CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,
  severity TEXT NOT NULL,
  damage_class TEXT,
  survival_rate NUMERIC(5,4),
  speed_alert BOOLEAN DEFAULT FALSE,
  footage_url TEXT,
  observation TEXT,
  detected_objects JSONB,
  recommended_action TEXT
);

CREATE TABLE IF NOT EXISTS authority_alerts (
  id UUID PRIMARY KEY,
  incident_id UUID REFERENCES incidents(id),
  department TEXT NOT NULL,
  priority TEXT NOT NULL,
  preventive_measures TEXT,
  remedial_measures TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
