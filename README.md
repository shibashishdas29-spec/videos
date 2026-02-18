# Accident Prevention & Detection Suite

A full-stack, modular accident detection web system with:

- **Dark minimalist responsive UI** (HTML/CSS/JS)
- **Node.js API gateway** for upload, report generation, alerts, and analytics
- **Python YOLOv5 + OpenCV analysis engine** for collision/object detection and risk scoring
- **PostgreSQL + MongoDB support** for structured reports and unstructured event timelines
- **JSON contracts** for easy API integration

## Project structure

- `frontend/` - User-facing dashboard and upload workflows
- `backend-node/` - Express API and orchestration layer
- `backend-python/` - Video analysis and simulation generation
- `database/` - PostgreSQL schema + MongoDB index setup
- `shared/json/` - API contracts and sample payloads

## Quick start

### 1) Python analyzer

```bash
cd backend-python
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python analyze_video.py --input ../backend-node/uploads/sample.mp4 --output ../backend-python/outputs/sample-report.json
```

### 2) Node backend

```bash
cd backend-node
npm install
npm run dev
```

### 3) Frontend

Serve `frontend/` with any static server, for example:

```bash
cd frontend
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Notes

- YOLOv5 weights are downloaded at first run by Torch Hub (`ultralytics/yolov5`).
- The system currently treats high-overlap, high-speed object interactions as collision candidates.
- Add real CCTV feeds by integrating RTSP endpoints in `backend-python/analyze_video.py` and creating a stream route in `backend-node`.
