# Modern Accident Prevention System (YOLO + OpenCV + Node + Python)

This project delivers a complete web program for **accident detection**, **authority alerting**, and **detailed accident review summaries** using:
- Frontend: HTML, CSS, JavaScript (modern dark minimalist, responsive)
- Backend API: Node.js + Express
- Video intelligence: Python + OpenCV + YOLO (Ultralytics)
- Databases: PostgreSQL + MongoDB (dual-write supported)

## Folder Structure

- `frontend/` — responsive web UI with two main sections (Detection + Authority Review)
- `backend-node/` — upload APIs, summary/report APIs, DB integrations
- `ml-service-python/` — YOLO/OpenCV analyzer for uploaded videos
- `database-config/` — PostgreSQL schema, Mongo indexes, sample JSON report
- `docker-compose.yml` — local PostgreSQL and MongoDB services

## Key Features

### Section 1: Detection (Road CCTV / Upload Feed)
- Upload custom road footage video.
- Analyze collisions and potential accidents using OpenCV motion analytics + YOLO object density.
- Speed alerting against configurable speed limits.
- Classifies damage as **Minor / Moderate / Severe**.

### Section 2: Authority Alert + Review Summary
- Generates detailed accident report with:
  - Date, time, place
  - Attached footage link
  - Alerts triggered
  - Preventive and remedial measures
- Dashboard charts for:
  - Severity distribution
  - Survival rate percentage trends
- Data table with saved observations and footage links.

## Quick Start

### 1) Start databases (optional but recommended)
```bash
docker compose up -d
```

### 2) Start Python ML analyzer
```bash
cd ml-service-python
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

### 3) Start Node API
```bash
cd backend-node
npm install
POSTGRES_URL=postgresql://accident_user:accident_pass@localhost:5432/accident_db \
MONGO_URL=mongodb://localhost:27017 \
ML_SERVICE_URL=http://localhost:8000/analyze \
node src/server.js
```

### 4) Open frontend
Serve `frontend/` with any static server (for example):
```bash
cd frontend
python -m http.server 8080
```
Open `http://localhost:8080`.

## API Endpoints

- `GET /health` — Node API health
- `POST /api/analyze` — video upload + analysis
- `GET /api/reports` — saved reports
- `GET /api/summary` — aggregate severity/survival summary

## Notes

- YOLO weights (`yolov8n.pt`) load automatically through Ultralytics if available.
- If YOLO load fails, OpenCV-based analytics continue to provide results.
- In production, move report storage from memory to DB query-backed retrieval.
