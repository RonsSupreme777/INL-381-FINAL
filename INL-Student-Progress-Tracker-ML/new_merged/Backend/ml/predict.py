"""
INL Student Progress Tracker — Live Risk Predictor
===================================================
Called by the Node.js backend as a child process.

Usage:
  python predict.py --attendance 65 --marks 48 --late 4

Returns a single line of JSON on stdout, e.g.:
  {"risk_level": 1, "classification": "High Risk", "confidence": 87.3, "risk_probability": 87.3}

Field meanings:
  risk_level        0 = Low Risk, 1 = High Risk  (the model's hard prediction)
  classification    "Low Risk" / "High Risk"
  confidence        probability of the PREDICTED class, as a percentage
  risk_probability  probability of HIGH RISK specifically (0-100).
                    The backend stores this as the numeric Risk_Level score
                    used by the dashboard thresholds.

On any failure it prints {"error": "..."} and exits non-zero so the
Node.js caller can detect the problem.
"""

import sys
import json
import argparse
import os

# ── Resolve the model path relative to this script's location ──
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(SCRIPT_DIR, 'risk_model.pkl')


def fail(message):
    print(json.dumps({"error": message}))
    sys.exit(1)


def load_model():
    if not os.path.exists(MODEL_PATH):
        fail(f"Model file not found at {MODEL_PATH}. Run train_model.py first.")
    try:
        import joblib
        return joblib.load(MODEL_PATH)
    except Exception as exc:                      # noqa: BLE001
        fail(f"Failed to load model: {exc}")


def predict(attendance, marks, late_submissions):
    try:
        import pandas as pd
    except Exception as exc:                      # noqa: BLE001
        fail(f"pandas not available: {exc}")

    model = load_model()

    # Single-row DataFrame — feature names MUST match training exactly
    input_data = pd.DataFrame([{
        'Attendance_Percentage': attendance,
        'Assignment_Average':    marks,
        'Late_Submissions':      late_submissions,
    }])

    try:
        risk_level  = int(model.predict(input_data)[0])
        probability = model.predict_proba(input_data)[0]   # [P(low), P(high)]
    except Exception as exc:                      # noqa: BLE001
        fail(f"Prediction failed: {exc}")

    prob_high   = round(float(probability[1]) * 100, 1)
    confidence  = round(float(probability[risk_level]) * 100, 1)
    classification = "High Risk" if risk_level == 1 else "Low Risk"

    result = {
        "risk_level":       risk_level,
        "classification":   classification,
        "confidence":       confidence,
        "risk_probability": prob_high,
    }
    print(json.dumps(result))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Predict student risk level.')
    parser.add_argument('--attendance', type=float, required=True,
                        help='Attendance percentage (0-100)')
    parser.add_argument('--marks', type=float, required=True,
                        help='Assignment average mark (0-100)')
    parser.add_argument('--late', type=float, required=True,
                        help='Number of late submissions (0-6)')
    args = parser.parse_args()

    predict(args.attendance, args.marks, args.late)
