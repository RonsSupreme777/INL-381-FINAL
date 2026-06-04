import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { activateAccount } from '../../services/authService'
import './LoginForm.css'

function LoginForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isFocused, setIsFocused] = useState({ email: false, password: false })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState('')

  // 1. Logic for "Sign In"
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const session = await login({ email, password })
      navigate(session?.user?.role === 'student' ? '/student' : '/dashboard')
    } catch (error) {
      setSubmitError(error?.message || 'Unable to sign in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 2. Logic for "Activate Account"
  const handleActivate = async () => {
    if (!email || !password) {
      setSubmitError('Please enter email and password to activate.')
      return
    }
    setSubmitError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const message = await activateAccount({ email, password, role })
      setSuccess(message || 'Account activated! Now click Sign In.')
    } catch (error) {
      setSubmitError(error?.message || 'Activation failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-form__wrapper">
      {/* ROLE TOGGLE */}
      <div className="login-form__role-toggle">
        <button
          type="button"
          className={`login-form__role-btn ${role === 'student' ? 'login-form__role-btn--active' : ''}`}
          onClick={() => setRole('student')}
        >
          Student
        </button>
        <button
          type="button"
          className={`login-form__role-btn ${role === 'lecturer' ? 'login-form__role-btn--active' : ''}`}
          onClick={() => setRole('lecturer')}
        >
          Lecturer
        </button>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        {/* EMAIL FIELD */}
        <div className="login-form__field">
          <label htmlFor="email" className="login-form__label">
            {role === 'student' ? 'Student Email' : 'Lecturer Email'}
          </label>
          <div className={`login-form__input-wrap ${isFocused.email ? 'login-form__input-wrap--focused' : ''}`}>
            <input
              id="email"
              type="email"
              className="login-form__input"
              placeholder="name@belgiumcampus.ac.za"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setIsFocused(f => ({ ...f, email: true }))}
              onBlur={() => setIsFocused(f => ({ ...f, email: false }))}
              required
            />
            <span className="login-form__input-glow" />
          </div>
        </div>

        {/* PASSWORD FIELD */}
        <div className="login-form__field">
          <label htmlFor="password" className="login-form__label">Password</label>
          <div className={`login-form__input-wrap ${isFocused.password ? 'login-form__input-wrap--focused' : ''}`}>
            <input
              id="password"
              type="password"
              className="login-form__input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setIsFocused(f => ({ ...f, password: true }))}
              onBlur={() => setIsFocused(f => ({ ...f, password: false }))}
              required
            />
            <span className="login-form__input-glow" />
          </div>
        </div>

        {/* STATUS MESSAGES */}
        {submitError && <p className="login-form__error">{submitError}</p>}
        {success && <p style={{ color: '#4ade80', fontSize: '0.84rem', marginTop: '6px' }}>{success}</p>}

        <div className="login-form__actions" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
          {/* PRIMARY BUTTON */}
          <button type="submit" className="login-form__submit" disabled={isSubmitting}>
            <span className="login-form__submit-text">{isSubmitting ? 'Processing...' : 'Sign In'}</span>
            {!isSubmitting && <span className="login-form__submit-icon" />}
          </button>

          {/* SECONDARY BUTTON */}
          <button 
            type="button" 
            className="login-form__activate-btn"
            onClick={handleActivate}
            disabled={isSubmitting}
          >
            First time? Activate Account
          </button>
        </div>
      </form>
    </div>
  )
}

export default LoginForm