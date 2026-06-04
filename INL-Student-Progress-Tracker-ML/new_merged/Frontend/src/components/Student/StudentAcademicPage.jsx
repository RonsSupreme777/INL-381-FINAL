import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getStudentAcademic } from '../../services/studentService'
import StudentTopNav from './StudentTopNav'
import '../Dashboard/DashboardPage.css'
import './StudentPortal.css'

function getRiskClass(risk) {
  if (risk === 'High Risk') return 'risk-pill risk-pill--high'
  if (risk === 'Medium Risk') return 'risk-pill risk-pill--medium'
  return 'risk-pill risk-pill--low'
}

function getBarClass(value) {
  if (value < 60) return 'student-progress__fill student-progress__fill--danger'
  if (value < 75) return 'student-progress__fill student-progress__fill--warning'
  return 'student-progress__fill student-progress__fill--success'
}

// ✅ NEW HELPER: Calculates Module Risk on the fly (Never pulled from DB!)
function calculateModuleRisk(attendance, mark) {
  const att = attendance || 0;
  const mk = mark || 0;
  const performanceScore = (att * 0.45) + (mk * 0.55);
  const riskScore = Math.max(0, Math.min(100, Math.round(100 - performanceScore)));

  if (riskScore >= 50) return 'High Risk';
  if (riskScore >= 25) return 'Medium Risk';
  return 'Low Risk';
}

function StudentAcademicPage() {
  const { token } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [academicData, setAcademicData] = useState({ modules: [], assignments: [] })

  useEffect(() => {
    const loadAcademicData = async () => {
      setError('')
      setIsLoading(true)
      try {
        const response = await getStudentAcademic(token)
        setAcademicData(response)
      } catch (err) {
        setError(err?.message || 'Could not load academic standing.')
      } finally {
        setIsLoading(false)
      }
    }

    loadAcademicData()
  }, [token])

  return (
    <div className="dashboard-page">
      <StudentTopNav />
      <main className="dashboard-main">
        <section className="dashboard-hero dashboard-hero--tight">
          <h1>My Academic Standing</h1>
        </section>

        {error ? <p className="status-message status-message--error">{error}</p> : null}
        {isLoading ? <p className="status-message">Loading academic data...</p> : null}

        {!isLoading && !error ? (
          <>
            <section className="panel">
              <div className="panel-header">
                <h2>My Modules</h2>
              </div>
              <div className="student-modules">
                {academicData.modules.map((module) => {
                  // ✅ Calculate the exact risk for this specific module dynamically
                  const dynamicRisk = calculateModuleRisk(module.attendance, module.mark);

                  return (
                    <article key={module.name} className="student-module">
                      <div className="student-module__header">
                        <h3>{module.name}</h3>
                        {/* ✅ Use the dynamically calculated risk */}
                        <span className={getRiskClass(dynamicRisk)}>{dynamicRisk}</span>
                      </div>
                      <div className="student-module__bars">
                        <div className="student-progress">
                          <div className="student-progress__meta">
                            <span>Attendance</span>
                            <span>{module.attendance}%</span>
                          </div>
                          <div className="student-progress__track">
                            <span className={getBarClass(module.attendance)} style={{ width: `${module.attendance}%` }} />
                          </div>
                        </div>
                        <div className="student-progress">
                          <div className="student-progress__meta">
                            <span>Mark</span>
                            <span>{module.mark}%</span>
                          </div>
                          <div className="student-progress__track">
                            <span className={getBarClass(module.mark)} style={{ width: `${module.mark}%` }} />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
            
            {/* ✅ DELETED: The "Recent Assignment Marks" section has been completely removed from here. */}
            
          </>
        ) : null}
      </main>
    </div>
  )
}

export default StudentAcademicPage