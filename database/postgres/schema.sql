CREATE TABLE IF NOT EXISTS accident_reports (
  id SERIAL PRIMARY KEY,
  report_id UUID UNIQUE NOT NULL,
  location VARCHAR(255) NOT NULL,
  authority_contact VARCHAR(255) NOT NULL,
  measures_taken TEXT,
  severity VARCHAR(40) NOT NULL,
  survival_rate INT,
  report_time TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_accident_reports_time ON accident_reports(report_time DESC);
