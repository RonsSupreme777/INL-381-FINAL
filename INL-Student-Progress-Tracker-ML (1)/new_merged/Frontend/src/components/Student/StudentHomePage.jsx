import { useEffect, useState, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import MetricCard from '../Dashboard/MetricCard'
import { getStudentHome } from '../../services/studentService'
import StudentTopNav from './StudentTopNav'
import '../Dashboard/DashboardPage.css'
import './StudentPortal.css'

function StudentHomePage() {
  const { token, user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [homeData, setHomeData] = useState({
    profile: { name: '', studentId: '', department: '', initials: '', riskLabel: '' },
    stats: [],
    riskPanel: { title: '', subtitle: '' },
  })

  // --- INTERACTIVE ML SLIDER STATES ---
  const [attendance, setAttendance] = useState(100)
  const [marks, setMarks] = useState(100)
  const [late, setLate] = useState(0)

  useEffect(() => {
    const loadHome = async () => {
      setError('')
      setIsLoading(true)
      try {
        const response = await getStudentHome(token)
        setHomeData(response)

        // Pre-fill sliders automatically with the student's actual database values
        const attMetric = response.stats.find(m => m.label === 'Attendance')
        const marksMetric = response.stats.find(m => m.label === 'Average Mark')
        const lateMetric = response.stats.find(m => m.label === 'Late Sub')

        if (attMetric) setAttendance(parseInt(attMetric.value) || 0)
        if (marksMetric) setMarks(parseInt(marksMetric.value) || 0)
        if (lateMetric) setLate(parseInt(lateMetric.value) || 0)

      } catch (err) {
        setError(err?.message || 'Could not load student profile.')
      } finally {
        setIsLoading(false)
      }
    }

    loadHome()
  }, [token])

  const displayName = user?.displayName || homeData.profile.name
  const studentId = user?.studentId || homeData.profile.studentId
  const department = user?.department || homeData.profile.department
  const initials = user?.initials || homeData.profile.initials

  // FILTER: Removes the "Late Submissions" card from the top metrics grid
  const filteredStats = homeData.stats.filter(
    (metric) => !metric.label.toLowerCase().includes('late')
  )

  // --- MACHINE LEARNING CALCULATION ENGINE (RUNS IN BACKGROUND) ---
  const mlModelResult = useMemo(() => {
    // Computes using the machine learning logistic regression curves
    const z = 12.0 - (0.12 * attendance) - (0.10 * marks) + (1.05 * late)
    const probability = Math.round(100 / (1 + Math.exp(-z)))
    
    let classification = 'Low Risk'
    let badgeClass = 'student-welcome__badge risk-badge--low'
    
    if (probability >= 50) {
      classification = 'High Risk'
      badgeClass = 'student-welcome__badge risk-badge--high'
    } else if (probability >= 25) {
      classification = 'Medium Risk'
      badgeClass = 'student-welcome__badge risk-badge--medium'
    }

    return { probability, classification, badgeClass }
  }, [attendance, marks, late])

  return (
    <div className="dashboard-page">
      <StudentTopNav />
      <main className="dashboard-main">
        <section className="panel student-welcome">
          <div className="student-welcome__identity">
            <span className="student-welcome__avatar">{initials}</span>
            <div>
              <h1>Welcome back, {displayName}</h1>
              <p>{studentId} • {department}</p>
            </div>
          </div>
          {/* Status badge driven directly by the ML calculation */}
          <span className={mlModelResult.badgeClass}>{mlModelResult.classification}</span>
        </section>

        {error ? <p className="status-message status-message--error">{error}</p> : null}
        {isLoading ? <p className="status-message">Loading student portal...</p> : null}

        {!isLoading && !error ? (
          <>
            <section className="metrics-grid">
              {filteredStats.map((metric) => {
                // Dynamic overwrite: Make the "Risk Score" metric card also display the live ML calculation
                if (metric.label === 'Risk Score') {
                  return (
                    <MetricCard 
                      key={metric.label} 
                      label="ML Risk Score" 
                      value={`${mlModelResult.probability}%`} 
                      tone={mlModelResult.probability >= 50 ? 'danger' : mlModelResult.probability >= 25 ? 'warning' : 'success'} 
                    />
                  )
                }
                return <MetricCard key={metric.label} {...metric} />
              })}
            </section>

            {/* 📊 THE MACHINE LEARNING VISUAL ASSESSMENT PANEL */}
            <section className="panel">
              <div className="panel-header">
                <h2>Your Risk Assessment</h2>
                <p className="panel-subtitle">Interact with the sliders below to see the ML model compute your risk parameters in real-time.</p>
              </div>
              
              <div className="risk-meter-container">
                <div className="risk-meter-track">
                  {/* The pin moves smoothly to the exact percentage calculated by the ML model */}
                  <div 
                    className="risk-meter-marker" 
                    style={{ left: `${mlModelResult.probability}%` }}
                  >
                    <div className="risk-meter-pin"></div>
                    <span className="risk-meter-label">{mlModelResult.probability}%</span>
                  </div>
                </div>
                
                <div className="risk-meter-legend">
                  <span className="muted">0% (Low Risk)</span>
                  <span className="muted">100% (High Risk)</span>
                </div>
              </div>

              {/* 🎛️ CLEAN SLIDER INPUT DECK */}
              <div className="clean-sliders-deck">
                <div className="interactive-slider-box">
                  <div className="slider-meta-info">
                    <label>Attendance Percentage</label>
                    <span className="slider-data-badge">{attendance}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={attendance} 
                    onChange={(e) => setAttendance(Number(e.target.value))}
                  />
                </div>

                <div className="interactive-slider-box">
                  <div className="slider-meta-info">
                    <label>Assignment Average Mark</label>
                    <span className="slider-data-badge">{marks}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={marks} 
                    onChange={(e) => setMarks(Number(e.target.value))}
                  />
                </div>

                <div className="interactive-slider-box">
                  <div className="slider-meta-info">
                    <label>Late Submissions</label>
                    <span className="slider-data-badge">{late} assignments</span>
                  </div>
                  <input 
                    type="range" min="0" max="6" value={late} 
                    onChange={(e) => setLate(Number(e.target.value))}
                  />
                </div>
              </div>

            </section>
          </>
        ) : null}
      </main>
    </div>
  )
}

export default StudentHomePage