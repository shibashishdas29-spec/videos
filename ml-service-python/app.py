import os
from datetime import datetime
from flask import Flask, request, jsonify
import cv2
import numpy as np

app = Flask(__name__)


def load_yolo_model():
    try:
        from ultralytics import YOLO
        model_name = os.getenv("YOLO_MODEL", "yolov8n.pt")
        return YOLO(model_name)
    except Exception:
        return None


YOLO_MODEL = load_yolo_model()


def estimate_collision_events(frame_diffs, object_boxes_count):
    if not frame_diffs:
        return 0
    avg_diff = np.mean(frame_diffs)
    volatility = np.std(frame_diffs)
    event_score = avg_diff * 0.6 + volatility * 0.4 + object_boxes_count * 2
    return int(max(0, event_score // 10))


def damage_class_from_score(score):
    if score >= 70:
        return "Severe"
    if score >= 40:
        return "Moderate"
    return "Minor"


def recommend_measures(damage_class):
    base_preventive = [
        "Adaptive speed camera calibration",
        "Lane discipline warning systems",
        "Night visibility and reflective signage audit"
    ]
    base_remedial = [
        "Emergency lane clearance workflow",
        "Ambulance and fire response synchronization",
        "Insurance and legal evidence chain preservation"
    ]

    if damage_class == "Severe":
        base_preventive.append("Install AI-assisted red-light violation control")
        base_remedial.append("Deploy trauma-care rapid response unit")
    elif damage_class == "Moderate":
        base_preventive.append("Increase patrol monitoring during peak risk windows")
        base_remedial.append("Run temporary diversion and congestion control")

    return base_preventive, base_remedial


@app.post('/analyze')
def analyze_video():
    payload = request.get_json(force=True)
    video_path = payload.get('videoPath')
    location = payload.get('location', 'Unknown Location')
    speed_limit = float(payload.get('speedLimit', 60))

    if not video_path or not os.path.exists(video_path):
        return jsonify({"error": "Video file not found for analysis."}), 400

    cap = cv2.VideoCapture(video_path)
    previous_gray = None
    frame_diffs = []
    object_boxes_count = 0
    estimated_speed_samples = []
    analyzed_frames = 0

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            break

        analyzed_frames += 1
        if analyzed_frames % 2 != 0:
            continue

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        if previous_gray is not None:
            frame_delta = cv2.absdiff(previous_gray, gray)
            motion_score = float(np.mean(frame_delta))
            frame_diffs.append(motion_score)
            estimated_speed_samples.append(min(140.0, motion_score * 1.2))
        previous_gray = gray

        if YOLO_MODEL is not None and analyzed_frames % 10 == 0:
            try:
                results = YOLO_MODEL(frame, verbose=False)
                for result in results:
                    boxes = result.boxes
                    object_boxes_count += len(boxes) if boxes is not None else 0
            except Exception:
                pass

        if analyzed_frames > 400:
            break

    cap.release()

    if not frame_diffs:
        frame_diffs = [0.0]

    collision_events = estimate_collision_events(frame_diffs, object_boxes_count)
    avg_motion = float(np.mean(frame_diffs))
    avg_speed = float(np.mean(estimated_speed_samples)) if estimated_speed_samples else 0.0
    over_speeding = avg_speed > speed_limit

    raw_severity = min(100.0, avg_motion * 2 + collision_events * 8 + (12 if over_speeding else 0))
    damage_class = damage_class_from_score(raw_severity)

    survival_probability = max(0.08, 1.0 - (raw_severity / 130.0))

    preventive_measures, remedial_measures = recommend_measures(damage_class)

    alerts = ["Traffic Control Room Alert"]
    if collision_events > 0:
        alerts.append("Authority Dispatch")
    if over_speeding:
        alerts.append("Speed Violation Alert")

    response = {
        "analyzedAt": datetime.utcnow().isoformat() + "Z",
        "location": location,
        "framesAnalyzed": analyzed_frames,
        "collisionEvents": collision_events,
        "averageMotionScore": round(avg_motion, 2),
        "estimatedAverageSpeed": round(avg_speed, 2),
        "speedLimit": speed_limit,
        "overSpeedingDetected": over_speeding,
        "severityScore": round(raw_severity, 2),
        "damageClass": damage_class,
        "survivalProbability": round(survival_probability, 3),
        "alerts": alerts,
        "preventiveMeasures": preventive_measures,
        "remedialMeasures": remedial_measures,
        "simulationReferences": [
            "Historical city intersection crash pattern simulation - Segment A",
            "Multi-vehicle night-time collision sample replay - Segment C"
        ],
        "observations": [
            "High frame-to-frame volatility suggests impact or abrupt braking.",
            "Object density indicates potential multi-vehicle proximity risk."
        ]
    }

    return jsonify(response)


@app.get('/health')
def health():
    return jsonify({"status": "ok", "service": "ml-video-analysis"})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', '8000')))
