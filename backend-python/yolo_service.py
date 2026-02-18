"""Optional YOLOv5 wrapper for object detection.
If torch/yolov5 load fails, caller should fallback gracefully.
"""


def detect_with_yolov5(frame):
    try:
        import torch

        model = torch.hub.load("ultralytics/yolov5", "yolov5s", verbose=False)
        results = model(frame)
        names = results.pandas().xyxy[0]["name"].tolist()
        return list(dict.fromkeys(names))
    except Exception:
        return []
