# Machine Learning Module — Risk Level Predictor (Additive Integration)

This module adds ML-based risk prediction to the tracker **without changing any
existing code**. Everything here is new; the original backend files are untouched.

## What was added (only these, nothing edited)

```
Backend/
├── ml/
│   ├── train_model.py        # trains + evaluates + exports the model
│   ├── predict.py            # CLI predictor (called per request)
│   ├── risk_model.pkl         # the trained model
│   ├── model_evaluation.png   # confusion matrix / coefficients / CV scores
│   ├── requirements.txt       # Python deps
│   └── data/
│       └── balanced_student_dataset.csv
├── mlPredictor.js            # Node -> Python bridge (spawns predict.py)
└── predictionService.js      # standalone Express service exposing the endpoints
```

## The model

A scikit-learn `Pipeline` of `StandardScaler` + `LogisticRegression`
(`class_weight="balanced"`) that predicts **High Risk (1)** vs **Low Risk (0)**
from three features:

| Feature                 | Meaning          | Range |
|-------------------------|------------------|-------|
| `Attendance_Percentage` | Attendance       | 0–100 |
| `Assignment_Average`    | Marks            | 0–100 |
| `Late_Submissions`      | Late submissions | 0–6   |

> **Dataset note:** the original Phase-1 `balanced_student_dataset.csv` was not
> in the project archive, so the CSV here is a reproducible stand-in generated to
> match the tiers in `seed.js`. Replace it with your real file (same column
> names) and re-run `train_model.py` to train on genuine data.

## Setup

```bash
cd Backend/ml
pip install -r requirements.txt      # Python deps
python train_model.py                # (re)generates risk_model.pkl
```

The Node side uses only packages the backend already depends on
(`express`, `mongoose`, `dotenv`) — nothing new to install for Node.

## How to run the integration (no edits to server.js required)

The prediction service is **standalone**. Start it next to the main backend:

```bash
# Terminal 1 — existing backend (unchanged)
node server.js            # http://localhost:5000

# Terminal 2 — new ML service
node predictionService.js # http://localhost:5001
```

It connects to the **same MongoDB** and reuses the **same auth middleware**, so
JWTs issued by the main backend work here too.

### Endpoints

| Method | Route                          | Auth          | Purpose                                   |
|--------|--------------------------------|---------------|-------------------------------------------|
| GET    | `/risk-prediction/:studentId`  | lecturer only | Predict for a stored student              |
| POST   | `/predict`                     | none          | Predict from raw `{attendance,marks,late}`|
| GET    | `/health`                      | none          | Service check                             |

Example:

```bash
curl -X POST http://localhost:5001/predict \
  -H "Content-Type: application/json" \
  -d '{"attendance":50,"marks":42,"late":4}'
# -> {"risk_level":1,"classification":"High Risk","confidence":99.8,"risk_probability":99.8}
```

`/risk-prediction/:studentId` reads the student (averaging module marks the same
way the app does) and returns the model output **without writing to the database**.

### Optional: mount into the existing server instead of running standalone

If you would rather serve the ML routes from the main backend on port 5000, add
these two lines to `server.js` yourself (this is the only edit, and it is
optional):

```js
const predictionRouter = require("./predictionService").router;
app.use(predictionRouter);
```

## Config

| Env var       | Default     | Purpose                                            |
|---------------|-------------|----------------------------------------------------|
| `ML_PORT`     | `5001`      | Port for the standalone ML service                 |
| `PYTHON_BIN`  | `python3`   | Python interpreter (`python` on most Windows boxes)|

Python and the packages in `requirements.txt` must be installed on whatever
machine runs the Node service.
