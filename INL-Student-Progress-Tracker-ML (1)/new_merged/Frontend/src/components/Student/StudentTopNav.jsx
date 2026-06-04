import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { label: 'My Profile', href: '/student', end: true },
  { label: 'Academic Standing', href: '/student/academic' },
  { label: 'Support Resources', href: '/student/support' },
]

function StudentTopNav() {
  const { logout } = useAuth()

  return (
    <header className="top-nav">
      <div className="top-nav__brand">
        <img src="/BC-logo.svg" alt="Belgium Campus ITversity" />
        <div className="top-nav__brand-text">
          <strong>My Portal</strong>
          <span>Student Success &amp; Risk Predictor</span>
        </div>
      </div>
      <nav className="top-nav__links" aria-label="Student navigation">
        {navItems.map((item) => (
          <NavLink key={item.label} to={item.href} end={item.end} className="top-nav__link">
            {item.label}
          </NavLink>
        ))}
      </nav>
      <Link to="/login" className="top-nav__logout" onClick={logout}>
        Logout
      </Link>
    </header>
  )
}

export default StudentTopNav
