import { useEffect, useState } from 'react'
import TopNav from './TopNav'
import { useAuth } from '../../context/AuthContext'
import { getRiskAnalyticsData } from '../../services/dashboardService'
import './DashboardPage.css'

function RiskAnalyticsPage() {
  const { token } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [analyticsData, setAnalyticsData] = useState({
    modelName: '',
    modelSubtitle: '',
    modelCaption: '',
    dashboardSubtitle: '',
    dashboardCaption: '',
    sources: [],
    powerBiEmbedUrl: '', 
  })

  useEffect(() => {
    const loadAnalyticsData = async () => {
      setError('')
      setIsLoading(true)
      try {
        const response = await getRiskAnalyticsData(token)
        setAnalyticsData(response)
      } catch (err) {
        setError(err?.message || 'Could not load analytics data.')
      } finally {
        setIsLoading(false)
      }
    }

    loadAnalyticsData()
  }, [token])

  return (
    <div className="dashboard-page">
      <TopNav />
      <main className="dashboard-main">
        <section className="dashboard-hero dashboard-hero--tight">
          <h1>Risk Analytics</h1>
          <p>Advanced risk analysis and predictions</p>
        </section>

        {error ? <p className="status-message status-message--error">{error}</p> : null}
        {isLoading ? <p className="status-message">Loading analytics...</p> : null}

        {!isLoading && !error ? (
          <>
            {/* Bottom Row: Full Width Detailed Analytics Panel */}
            <section className="panel" style={{ marginTop: '24px' }}>
              <div className="panel-header">
                <h2>Detailed Analytics</h2>
                {/* The dropdown select menu has been completely removed from here */}
              </div>
              
              {/* The panel is now permanently locked to display the Power BI iframe */}
              <div className="powerbi-container" style={{ width: '100%', height: '700px' }}>
                <iframe 
                  title="Risk Analytics Power BI Dashboard"
                  width="100%" 
                  height="100%" 
                  src={analyticsData.powerBiEmbedUrl || "https://app.powerbi.com/reportEmbed?reportId=5601b8c1-3d15-4b05-ae85-bf7ff69cefd5&autoAuth=true&ctid=ea1a909b-6600-4a25-82a5-0c6ed7d0513b"} 
                  frameBorder="0" 
                  allowFullScreen={true}>
                </iframe>
              </div>
            </section>
          </>
        ) : null}

      </main>
    </div>
  )
}

export default RiskAnalyticsPage