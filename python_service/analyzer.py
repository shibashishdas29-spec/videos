from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any

import cv2
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

ROOT = Path(__file__).resolve().parent
SIMULATION_FILE = ROOT / "sample_records" / "simulation_records.json"


def safe_frame_features(video_path: str | None) -> dict[str, Any]:
    """Extract lightweight motion features from video to emulate collision scoring when YOLO weights are absent."""
    if not video_path:
        return {"motion": 0.15, "brightness": 0.4}

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return {"motion": 0.2, "brightness": 0.45}

    prev_gray = None
    motion_acc = 0.0
    bright_acc = 0.0
    frame_count = 0

    while frame_count < 60:
        ok, frame = cap.read()
        if not ok:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        bright_acc += float(gray.mean())
        if prev_gray is not None:
            diff = cv2.absdiff(prev_gray, gray)
            motion_acc += float(diff.mean())
        prev_gray = gray
        frame_count += 1

    cap.release()
    if frame_count == 0:
        return {"motion": 0.2, "brightness": 0.45}

    return {
        "motion": min(motion_acc / max(frame_count, 1) / 35.0, 1.0),
        "brightness": min((bright_acc / frame_count) / 255.0, 1.0),
    }


def map_score_to_assessment(score: float) -> dict[str, Any]:
    if score > 0.75:
        return {
            "severity": "critical",
            "damageClass": "rollover/high-impact",
            "survivalRate": 0.56,
            "recommendedAction": "Immediate medical dispatch, emergency corridor activation, and full lane closure.",
        }
    if score > 0.55:
        return {
            "severity": "high",
            "damageClass": "major-collision",
            "survivalRate": 0.73,
            "recommendedAction": "Dispatch EMS + police and apply dynamic speed controls 1km upstream.",
        }
    if score > 0.35:
        return {
            "severity": "medium",
            "damageClass": "moderate-impact",
            "survivalRate": 0.86,
            "recommendedAction": "Send rapid response patrol and activate caution alerts for nearby lanes.",
        }
    return {
        "severity": "low",
        "damageClass": "minor-contact",
        "survivalRate": 0.96,
        "recommendedAction": "Monitor zone and trigger preventive signage for speed and lane discipline.",
    }


@app.post("/analyze")
def analyze_video():
    payload = request.get_json(force=True)
    avg_speed = float(payload.get("avgSpeed", 0))
    features = safe_frame_features(payload.get("videoPath"))

    # Hybrid score placeholder. In production, replace with YOLOv5 detections + tracking events.
    collision_score = min(1.0, 0.45 * features["motion"] + 0.35 * (avg_speed / 110.0) + 0.2 * (1 - features["brightness"]))
    assessment = map_score_to_assessment(collision_score)

    detected_objects = ["car", "truck", "bike", "pedestrian"]
    random.shuffle(detected_objects)

    result = {
        "accidentDetected": collision_score > 0.33,
        "severity": assessment["severity"],
        "damageClass": assessment["damageClass"],
        "survivalRate": assessment["survivalRate"],
        "detectedObjects": detected_objects[: random.randint(2, 4)],
        "recommendedAction": assessment["recommendedAction"],
        "observation": f"Motion index={features['motion']:.2f}, speed={avg_speed:.1f} km/h, risk score={collision_score:.2f}.",
        "footageUrl": "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
    }
    return jsonify(result)


@app.post("/simulate")
def simulate():
    records = json.loads(SIMULATION_FILE.read_text(encoding="utf-8"))
    return jsonify(random.choice(records))


@app.get("/health")
def health_check():
    return jsonify({"status": "ok", "service": "python-analyzer"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=False)
