/**
 * predictionService.js  —  ML Risk Prediction integration (ADDITIVE)
 * ============================================================================
 * This file integrates the Phase-2 machine-learning model WITHOUT modifying any
 * existing code in the tracker. It is fully self-contained.
 *
 * It reuses (read-only, via require) the project's existing pieces:
 *   - ./models/Student      the Student schema/model
 *   - ./middleware/auth      the same auth + isTeacher guards
 *   - ./.env                 the same MONGODB_URI / JWT_SECRET
 *
 * TWO WAYS TO USE IT — pick one, no edits to server.js required for either:
 *
 *  (A) Standalone microservice (default, ZERO edits):
 *        node predictionService.js
 *      Runs its own Express server on ML_PORT (default 5001) alongside the
 *      main backend on 5000, sharing the same database. Endpoints:
 *        GET  /risk-prediction/:studentId   (lecturer only)
 *        POST /predict   body: { attendance, marks, late }
 *        GET  /health
 *
 *  (B) Optional — mount into the existing server yourself (one line you add):
 *        const predictionRouter = require("./predictionService").router;
 *        app.use(predictionRouter);
 *      (Only if you choose to; not required.)
 *
 * The Python interpreter is configurable via PYTHON_BIN (see mlPredictor.js).
 * ============================================================================
 */

const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const Student = require("./models/Student");
const { auth, isTeacher } = require("./middleware/auth");
const { predictRisk } = require("./mlPredictor");

// ----------------------------------------------------------------------------
// Derive the model's three features from a student document, mirroring how the
// existing app stores data (module marks averaged, or Assignment_Average).
// This only READS the document; it never writes to the database.
// ----------------------------------------------------------------------------
function extractFeatures(studentDoc) {
  const student = studentDoc.toObject ? studentDoc.toObject() : studentDoc;

  let marks;
  if (Array.isArray(student.Modules) && student.Modules.length > 0) {
    const total = student.Modules.reduce((sum, m) => sum + (m.mark || 0), 0);
    marks = Math.round(total / student.Modules.length);
  } else {
    marks = student.Assignment_Average || 0;
  }

  return {
    attendance: student.Attendance_Percentage || 0,
    marks,
    late: student.Late_Submissions || 0,
  };
}

// ----------------------------------------------------------------------------
// Router with the prediction endpoints (exported so it can optionally be
// mounted into the main app instead of run standalone).
// ----------------------------------------------------------------------------
const router = express.Router();

// Predict for an existing student by id (lecturer only)
router.get("/risk-prediction/:studentId", auth, isTeacher, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) return res.status(404).send("Student not found");

    const features = extractFeatures(student);
    const prediction = await predictRisk(features);

    res.json({
      studentId: req.params.studentId,
      featuresUsed: features,
      risk_level: prediction.risk_level,           // 0 or 1 (hard prediction)
      classification: prediction.classification,   // "Low Risk" / "High Risk"
      confidence: prediction.confidence,           // 0-100 (predicted class)
      risk_probability: prediction.risk_probability, // 0-100 (prob of High Risk)
    });
  } catch (err) {
    console.error("Risk prediction error:", err.message);
    res.status(500).json({ error: "Risk prediction failed", detail: err.message });
  }
});

// Predict from raw features (handy for testing / ad-hoc what-ifs)
router.post("/predict", async (req, res) => {
  try {
    const { attendance, marks, late } = req.body || {};
    if (attendance == null || marks == null || late == null) {
      return res.status(400).json({
        error: "Provide attendance, marks and late in the JSON body.",
      });
    }
    const prediction = await predictRisk({ attendance, marks, late });
    res.json(prediction);
  } catch (err) {
    console.error("Prediction error:", err.message);
    res.status(500).json({ error: "Prediction failed", detail: err.message });
  }
});

router.get("/health", (_req, res) => res.json({ status: "ok", service: "ml-prediction" }));

// ----------------------------------------------------------------------------
// Standalone server — only runs when this file is executed directly.
// ----------------------------------------------------------------------------
if (require.main === module) {
  const cors = require("cors");
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Reuse the same database the main backend uses
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("✅ [ML Service] MongoDB Connected"))
    .catch((err) => console.log("[ML Service] Mongo error:", err.message));

  app.use(router);

  const ML_PORT = process.env.ML_PORT || 5001;
  app.listen(ML_PORT, () =>
    console.log(`🤖 ML Prediction service running on port ${ML_PORT}`)
  );
}

module.exports = { router, extractFeatures };
