// Talks to the standalone ML prediction service (default port 5001).
// Kept separate from apiClient.js because that helper targets the main
// backend (VITE_API_BASE_URL / port 5000); the model runs on its own port.

const ML_BASE_URL = import.meta.env.VITE_ML_BASE_URL?.trim() || 'http://localhost:5001'

// Predict for a student stored in the database (needs a lecturer token).
// Returns: { studentId, featuresUsed, risk_level, classification, confidence, risk_probability }
export async function getMlPrediction(studentId, token) {
  const res = await fetch(`${ML_BASE_URL}/risk-prediction/${studentId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`ML request failed (${res.status}) ${detail}`)
  }
  return res.json()
}

// What-if prediction from raw numbers (no login or database needed).
// Returns: { risk_level, classification, confidence, risk_probability }
export async function predictRaw({ attendance, marks, late }) {
  const res = await fetch(`${ML_BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ attendance, marks, late }),
  })
  if (!res.ok) throw new Error(`ML request failed (${res.status})`)
  return res.json()
}
