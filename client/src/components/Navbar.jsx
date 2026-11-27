import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="brand">Balochistan Tourism Planner</span>
        {user ? (
          <nav className="nav-links">
            <NavLink to="/" end>Explore</NavLink>
            <NavLink to="/trips">My trips</NavLink>
            <button type="button" className="btn btn-light" onClick={handleLogout}>Log out</button>
          </nav>
        ) : (
          <nav className="nav-links">
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/signup">Sign up</NavLink>
          </nav>
        )}
      </div>
    </header>
  )
}
