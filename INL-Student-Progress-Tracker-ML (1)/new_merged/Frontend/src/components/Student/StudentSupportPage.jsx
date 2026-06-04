import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getStudentSupport } from '../../services/studentService'
import StudentTopNav from './StudentTopNav'
import '../Dashboard/DashboardPage.css'
import './StudentPortal.css'

function tipClass(tone) {
  if (tone === 'danger') return 'student-tip student-tip--danger'
  return 'student-tip student-tip--info'
}

function actionIconClass(tone) {
  return `student-help__icon student-help__icon--${tone}`
}

function StudentSupportPage() {
  const { token } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [supportData, setSupportData] = useState({ tips: [], helpActions: [] })

  useEffect(() => {
    const loadSupport = async () => {
      setError('')
      setIsLoading(true)
      try {
        const response = await getStudentSupport(token)
        setSupportData(response)
      } catch (err) {
        setError(err?.message || 'Could not load support resources.')
      } finally {
        setIsLoading(false)
      }
    }

    loadSupport()
  }, [token])

  return (
    <div className="dashboard-page">
      <StudentTopNav />
      <main className="dashboard-main">
        <section className="dashboard-hero dashboard-hero--tight">
          <h1>Support Resources</h1>
        </section>

        {error ? <p className="status-message status-message--error">{error}</p> : null}
        {isLoading ? <p className="status-message">Loading support resources...</p> : null}

        {!isLoading && !error ? (
          <>
            <section className="panel">
              <div className="panel-header">
                <h2>Personalized Study Tips</h2>
              </div>
              <div className="student-tips">
                {supportData.tips.map((tip) => (
                  <article key={tip.title} className={tipClass(tip.tone)}>
                    <h3>{tip.title}</h3>
                    <p>{tip.description}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Get Help</h2>
              </div>
              <div className="student-help-grid">
                {supportData.helpActions.map((action) => (
                  <button key={action.title} type="button" className="student-help">
                    <span className={actionIconClass(action.tone)} />
                    <span>
                      <strong>{action.title}</strong>
                      <small>{action.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : null}
      </main>
    </div>
  )
}

export default StudentSupportPage
