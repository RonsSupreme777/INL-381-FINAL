/**
 * mlPredictor.js
 * ----------------------------------------------------------------------------
 * Bridges the Node.js backend to the Python machine-learning model.
 *
 * It spawns `ml/predict.py` as a child process, passes the student's features
 * as CLI arguments, and parses the single line of JSON that the script prints
 * to stdout.
 *
 * The Python side returns:
 *   {
 *     "risk_level":       0 | 1,          // hard prediction
 *     "classification":   "Low Risk" | "High Risk",
 *     "confidence":       0-100,          // confidence in the predicted class
 *     "risk_probability": 0-100           // probability of HIGH risk
 *   }
 *
 * Configure the Python interpreter with the PYTHON_BIN env var
 * (defaults to "python3"; use "python" on most Windows setups).
 * ----------------------------------------------------------------------------
 */

const { spawn } = require("child_process");
const path = require("path");

const PYTHON_BIN = process.env.PYTHON_BIN || "python3";
const PREDICT_SCRIPT = path.join(__dirname, "ml", "predict.py");

/**
 * Run the ML model for a single student.
 * @param {Object} features
 * @param {number} features.attendance  Attendance percentage (0-100)
 * @param {number} features.marks       Assignment average (0-100)
 * @param {number} features.late        Late submissions (0-6)
 * @returns {Promise<{risk_level:number, classification:string, confidence:number, risk_probability:number}>}
 */
function predictRisk({ attendance, marks, late }) {
  return new Promise((resolve, reject) => {
    const args = [
      PREDICT_SCRIPT,
      "--attendance", String(attendance ?? 0),
      "--marks", String(marks ?? 0),
      "--late", String(late ?? 0),
    ];

    const child = spawn(PYTHON_BIN, args);

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk) => (stderr += chunk.toString()));

    child.on("error", (err) => {
      // e.g. python not installed / not on PATH
      reject(new Error(`Failed to start Python (${PYTHON_BIN}): ${err.message}`));
    });

    child.on("close", (code) => {
      const text = stdout.trim();
      let parsed;
      try {
        // predict.py prints exactly one line of JSON
        parsed = JSON.parse(text.split("\n").pop());
      } catch (e) {
        return reject(
          new Error(`Could not parse model output. code=${code} stdout="${text}" stderr="${stderr.trim()}"`)
        );
      }

      if (parsed.error) return reject(new Error(parsed.error));
      if (code !== 0) return reject(new Error(`predict.py exited with code ${code}: ${stderr.trim()}`));

      resolve(parsed);
    });
  });
}

module.exports = { predictRisk };
