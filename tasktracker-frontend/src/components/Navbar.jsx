import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }
  const isActive = (path) => location.pathname === path ? 'active' : ''

  if (!user) return null

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">⏱</span>
        <span className="brand-name">TaskTracker</span>
      </div>
      <div className="navbar-links">
        <Link to="/" className={isActive('/')}>Tasks</Link>
        <Link to="/timelogs" className={isActive('/timelogs')}>Time Logs</Link>
        <Link to="/summary" className={isActive('/summary')}>Summary</Link>
      </div>
      <div className="navbar-user">
        <span className="user-name">{user.name}</span>
        <button className="btn-ghost" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  )
}
