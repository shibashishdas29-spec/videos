# Modern Accident Prevention & Detection System

Full-stack web platform for **accident detection and prevention** using a **custom video upload feed**, YOLOv5/OpenCV-inspired analysis pipeline, authority alerting workflow, and analytics dashboard.

## Architecture

- **Frontend (`frontend/`)**: Modern dark minimalist responsive UI (HTML/CSS/JS), two main sections:
  1. Road accident detection from CCTV/user video + speed alerts + simulation playback.
  2. Authority alert generation and detailed accident review summary.
- **Node.js Backend (`backend/`)**: REST API orchestration, report persistence, alert generation, Python analyzer integration.
- **Python Analyzer (`python_service/`)**: OpenCV frame analysis + YOLOv5-compatible integration point, simulation feeds from previous records.
- **Data layer (`db/`)**: PostgreSQL schema + MongoDB collection definitions for easy API integration.

## Features

- Upload video footage to trigger collision detection.
- Accident classification (`low/medium/high/critical`) and damage class prediction.
- Speed warning detection and recommended preventive action.
- Simulation feed analyzer from historical sample records.
- Authority alert dispatch with remedial/preventive measure summary.
- Analytics with charts + table including survival rate percentages, observations, and attached footage links.
- Mobile-responsive low-tone dark UI with subtle animations.

## Quick Start

### 1) Prerequisites

- Node.js 18+
- Python 3.10+
- Docker (optional, for PostgreSQL + MongoDB)

### 2) Start databases (optional)

```bash
docker compose up -d
```

### 3) Start Python analysis service

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r python_service/requirements.txt
python python_service/analyzer.py
```

### 4) Start Node backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 5) Serve frontend

```bash
python -m http.server 8080 -d frontend
```

Open: `http://localhost:8080`

## REST API Endpoints

- `POST /api/detection/analyze` - Analyze uploaded video using Python analyzer.
- `POST /api/detection/simulate` - Process random historical simulation record.
- `GET /api/reports` - Fetch all accident reports for charts/tables.
- `GET /api/reports/latest` - Fetch latest report.
- `POST /api/alerts/dispatch` - Send authority alert and get review summary.

## Production Integration Notes

- Replace analyzer scoring logic with actual **YOLOv5 model loading and inference** (PyTorch weights).
- Persist reports in PostgreSQL/MongoDB (currently JSON-backed for local development simplicity).
- Secure upload and alert routes with auth + role-based access.
- Add asynchronous queueing (Redis/Celery/BullMQ) for long video processing.

