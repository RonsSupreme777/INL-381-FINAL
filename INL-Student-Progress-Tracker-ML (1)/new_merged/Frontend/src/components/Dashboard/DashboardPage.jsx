import { useEffect, useMemo, useState } from 'react'
import TopNav from './TopNav'
import MetricCard from './MetricCard'
import RiskByDepartment from './RiskByDepartment'
import StudentTable from './StudentTable'
import { useAuth } from '../../context/AuthContext'
import { getDashboardSummary } from '../../services/dashboardService'
import './DashboardPage.css'

function DashboardPage() {
  const { token } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboardData, setDashboardData] = useState({ metrics: [], departments: [], students: [] })
  const [search, setSearch] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      setError('')
      setIsLoading(true)
      try {
        const data = await getDashboardSummary(token)
        setDashboardData(data)
      } catch (err) {
        setError(err?.message || 'Could not load dashboard data.')
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboard()
  }, [token])

  // ✅ 1. THE METRICS FILTER & TRANSFORMER
  const displayMetrics = useMemo(() => {
    if (!dashboardData.metrics) return [];

    return dashboardData.metrics
      // Step A: Completely remove the Risk Score/Percentage card
      .filter((metric) => !metric.label.toLowerCase().includes('risk score'))
      
      // Step B: Intercept the Medium Risk card and force it to be Low Risk
      .map((metric) => {
        if (metric.label.includes('Medium Risk')) {
          return {
            ...metric,
            label: metric.label.replace('Medium Risk', 'Low Risk'),
            tone: 'success' // Changes the visual color from yellow/warning to green
          };
        }
        return metric;
      });
  }, [dashboardData.metrics]);

  // ✅ 2. TABLE FILTER
  const visibleStudents = useMemo(() => {
    // Only keep High Risk students for this specific table
    const highRiskOnly = dashboardData.students.filter(
      (student) => student.Risk_Status === 'High Risk'
    );

    const searchTerm = search.trim().toLowerCase()
    if (!searchTerm) return highRiskOnly

    return highRiskOnly.filter(
      (row) =>
        row.First_Name?.toLowerCase().includes(searchTerm) ||
        row.Last_Name?.toLowerCase().includes(searchTerm) ||
        row.Student_ID?.toLowerCase().includes(searchTerm)
    )
  }, [dashboardData.students, search])

  return (
    <div className="dashboard-page">
      <TopNav />
      <main className="dashboard-main">
        <section className="dashboard-hero panel">
          <h1>Lecturer Dashboard</h1>
          <p>Overview of student performance and risk indicators</p>
        </section>

        {error ? <p className="status-message status-message--error">{error}</p> : null}
        {isLoading ? <p className="status-message">Loading dashboard data...</p> : null}

        {!isLoading && !error ? (
          <>
            <section className="metrics-grid">
              {displayMetrics.map((metric) => (
                <MetricCard key={metric.label} {...metric} />
              ))}
            </section>

            <section className="analytics-grid">
              <article className="panel chart-panel">
                <div className="panel-header">
                  <h2>Risk Distribution</h2>
                  <button type="button" className="panel-link">
                    Report
                  </button>
                </div>
                
                {/* ✅ 4. THE LIVE POWER BI EMBED */}
                <div className="power-bi-container" style={{ width: '100%', height: '400px', marginTop: '16px', borderRadius: '8px', overflow: 'hidden' }}>
                  <iframe
                    title="Risk Distribution Dashboard"
                    width="100%"
                    height="100%"
                    src="https://app.powerbi.com/reportEmbed?reportId=5601b8c1-3d15-4b05-ae85-bf7ff69cefd5&autoAuth=true&ctid=ea1a909b-6600-4a25-82a5-0c6ed7d0513b"
                    frameBorder="0"
                    allowFullScreen={true}
                  ></iframe>
                </div>
                
              </article>

              <article className="panel">
                <div className="panel-header">
                  <h2>Risk by Department</h2>
                </div>
                <RiskByDepartment items={dashboardData.departments} />
              </article>
            </section>

            <section>
              <article className="panel table-panel">
                <div className="panel-header">
                  <h2>High-Risk Students</h2>
                  <input
                    type="search"
                    placeholder="Search students..."
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                {/* Passes the strictly filtered High-Risk list to the table component */}
                <StudentTable rows={visibleStudents} />
              </article>
            </section>
          </>
        ) : null}
      </main>
    </div>
  )
}

export default DashboardPage