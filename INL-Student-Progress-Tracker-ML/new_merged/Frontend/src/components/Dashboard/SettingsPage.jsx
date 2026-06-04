import { useEffect, useState } from 'react'
import TopNav from './TopNav'
import { useAuth } from '../../context/AuthContext'
import { getSettings, updateSettings } from '../../services/dashboardService'
import './DashboardPage.css'

function SettingsPage() {
  const { token } = useAuth()
  const [settings, setSettings] = useState({
    highRiskAlerts: true,
    weeklySummary: true,
    interventionReminders: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  useEffect(() => {
    const loadSettings = async () => {
      setError('')
      setIsLoading(true)
      try {
        const response = await getSettings(token)
        setSettings(response)
      } catch (err) {
        setError(err?.message || 'Could not load settings.')
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [token])

  const handleToggle = async (key) => {
    const previousSettings = settings
    const nextSettings = { ...previousSettings, [key]: !previousSettings[key] }
    setSettings(nextSettings)
    setSaveMessage('')
    setIsSaving(true)
    try {
      await updateSettings(token, nextSettings)
      setSaveMessage('Settings saved.')
    } catch (err) {
      setError(err?.message || 'Could not save settings.')
      setSettings(previousSettings)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="dashboard-page">
      <TopNav />
      <main className="dashboard-main">
        <section className="dashboard-hero dashboard-hero--tight">
          <h1>Settings</h1>
        </section>

        <section className="settings-grid">
          <article className="panel settings-panel">
            <div className="panel-header">
              <h2>Notification Preferences</h2>
            </div>
            {error ? <p className="status-message status-message--error">{error}</p> : null}
            {saveMessage ? <p className="status-message status-message--success">{saveMessage}</p> : null}
            {isLoading ? <p className="status-message">Loading settings...</p> : null}

            {!isLoading ? (
            <div className="settings-list">
              <label className="settings-item">
                <span>Email alerts for high risk students</span>
                <input
                  type="checkbox"
                  checked={settings.highRiskAlerts}
                  disabled={isSaving}
                  onChange={() => handleToggle('highRiskAlerts')}
                />
              </label>
              <label className="settings-item">
                <span>Weekly summary reports</span>
                <input
                  type="checkbox"
                  checked={settings.weeklySummary}
                  disabled={isSaving}
                  onChange={() => handleToggle('weeklySummary')}
                />
              </label>
              <label className="settings-item">
                <span>Intervention reminders</span>
                <input
                  type="checkbox"
                  checked={settings.interventionReminders}
                  disabled={isSaving}
                  onChange={() => handleToggle('interventionReminders')}
                />
              </label>
            </div>
            ) : null}
          </article>
        </section>

      </main>
    </div>
  )
}

export default SettingsPage
