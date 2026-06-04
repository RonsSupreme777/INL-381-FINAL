import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', end: true },
  { label: 'Student Directory', href: '/dashboard/students' },
  { label: 'Risk Analytics', href: '/dashboard/analytics' },
  { label: 'Settings', href: '/dashboard/settings' },
]

function TopNav() {
  const { logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  return (
    <header className="top-nav">
      <div className="top-nav__brand">
        <img src="/BC-logo.svg" alt="Belgium Campus ITversity" />
        <div className="top-nav__brand-text">
          <strong>Belgium Campus ITversity</strong>
          <span>Student Success &amp; Risk Predictor</span>
        </div>
      </div>
      <nav className="top-nav__links" aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink key={item.label} to={item.href} end={item.end} className="top-nav__link">
            {item.label}
          </NavLink>
        ))}
      </nav>
      <Link to="/login" className="top-nav__logout" onClick={handleLogout}>
        Logout
      </Link>
    </header>
  )
}

export default TopNav
