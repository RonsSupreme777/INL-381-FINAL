import { useEffect, useMemo, useState } from 'react'
import TopNav from './TopNav'
import { useAuth } from '../../context/AuthContext'
import { getStudentDirectory } from '../../services/dashboardService'
import { getMlPrediction } from '../../services/mlService'
import './DashboardPage.css'

function getRiskClass(status) {
  if (status === 'High Risk') return 'risk-pill risk-pill--high'
  if (status === 'Medium Risk') return 'risk-pill risk-pill--medium'
  return 'risk-pill risk-pill--low'
}

function StudentDirectoryPage() {
  const { token } = useAuth()
  const [query, setQuery] = useState('')
  const [students, setStudents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [mlPredictions, setMlPredictions] = useState({})
  const [mlRunning, setMlRunning] = useState(false)

  useEffect(() => {
    const loadStudents = async () => {
      setError('')
      setIsLoading(true)
      try {
        const response = await getStudentDirectory(token)
        setStudents(response)
      } catch (err) {
        setError(err?.message || 'Could not load student directory.')
      } finally {
        setIsLoading(false)
      }
    }
    loadStudents()
  }, [token])

  const filteredStudents = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return students
    return students.filter(
      (student) =>
        student.First_Name?.toLowerCase().includes(search) ||
        student.Last_Name?.toLowerCase().includes(search) ||
        student.Student_ID?.toLowerCase().includes(search)
    )
  }, [students, query])

  // Fetch ML predictions for the currently visible students and store them
  // keyed by their database _id. Runs them in parallel.
  const runMlPredictions = async () => {
    setMlRunning(true)
    try {
      const entries = await Promise.all(
        filteredStudents.map(async (student) => {
          try {
            const prediction = await getMlPrediction(student._id, token)
            return [student._id, prediction]
          } catch {
            return [student._id, { error: true }]
          }
        })
      )
      setMlPredictions((prev) => ({ ...prev, ...Object.fromEntries(entries) }))
    } finally {
      setMlRunning(false)
    }
  }

  return (
    <div className="dashboard-page">
      <TopNav />
      <main className="dashboard-main">
        <section className="dashboard-hero dashboard-hero--tight">
          <h1>Student Directory</h1>
          <p>View and manage all students</p>
        </section>

        <section className="panel">
          <div className="panel-header panel-header--stack">
            <input
              type="search"
              placeholder="Search by name or ID..."
              className="search-input directory-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              className="table-btn"
              onClick={runMlPredictions}
              disabled={mlRunning || isLoading || filteredStudents.length === 0}
            >
              {mlRunning ? 'Running ML…' : 'Run ML Predictions'}
            </button>
          </div>

          {error && <p className="status-message status-message--error">{error}</p>}
          {isLoading && <p className="status-message">Loading student directory...</p>}

          {!isLoading && !error && (
            <div className="table-wrap">
              <table className="student-table student-table--directory">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>ID</th>
                    <th>Attendance</th>
                    <th>Avg Mark</th> 
                    {/* ✅ Removed the old Risk Score and Status headers */}
                    <th>ML Prediction</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id || student.Student_ID}>
                      <td>
                        <div className="student-cell">
                          <span className="student-avatar">
                            {student.First_Name?.[0]}{student.Last_Name?.[0]}
                          </span>
                          <span>{student.First_Name} {student.Last_Name}</span>
                        </div>
                      </td>
                      <td>{student.Student_ID}</td>
                      <td>{student.Attendance_Percentage}%</td>
                      <td>{student.Assignment_Average}%</td> 
                      
                      {/* ✅ Removed the old Risk Score and Status table cells */}
                      
                      <td>
                        {(() => {
                          const prediction = mlPredictions[student._id]
                          if (!prediction) return <span className="muted">—</span>
                          if (prediction.error) return <span className="muted">Unavailable</span>
                          return (
                            <span className={getRiskClass(prediction.classification)}>
                              {prediction.classification} · {prediction.confidence}%
                            </span>
                          )
                        })()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default StudentDirectoryPage