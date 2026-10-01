import { Link, useNavigate } from 'react-router-dom';

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAdmin, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar-glass">
      <div className="navbar-container">
        <Link to="/campaigns" className="navbar-logo">
          <span className="logo-text">FundRaise</span>
        </Link>
        <nav className="navbar-links">
          <button onClick={toggleTheme} className="theme-toggle-btn" aria-label="Toggle theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          
          {user ? (
            <>
              {isAdmin ? (
                <Link to="/admin-dashboard" className="nav-link">
                  <span style={{color: 'var(--accent-primary)', fontWeight: 'bold'}}>Admin Panel</span>
                </Link>
              ) : (
                <>
                  <Link to="/dashboard" className="nav-link">
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/create-campaign" className="nav-link btn btn-primary">
                    <span>Create Campaign</span>
                  </Link>
                </>
              )}
              <button onClick={handleLogout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}>

                <span>Logout ({user})</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-link btn btn-primary">

              <span>Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
