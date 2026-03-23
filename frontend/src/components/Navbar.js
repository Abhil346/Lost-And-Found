import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import API from '../utils/api';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await API.post('/auth/logout'); // destroy session on server
    } catch (err) {
      // proceed with local logout regardless
    }
    logout();
    navigate('/');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <Link to="/" style={styles.brandLink}>Lost & Found</Link>
      </div>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Home</Link>
        <Link to="/search" style={styles.link}>Search</Link>
        {user ? (
          <>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            <Link to="/report" style={styles.link}>Report Item</Link>
            {user.role === 'admin' && (
              <Link to="/admin" style={styles.link}>Admin</Link>
            )}
            <button onClick={handleLogout} style={styles.logoutBtn}>
              Logout ({user.name})
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.registerLink}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#2c3e50',
    color: 'white',
    flexWrap: 'wrap',
    gap: '10px',
  },
  brand: { fontSize: '1.3rem', fontWeight: 'bold' },
  brandLink: { color: 'white', textDecoration: 'none' },
  links: { display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' },
  link: { color: '#ecf0f1', textDecoration: 'none', fontSize: '0.95rem' },
  registerLink: {
    color: 'white',
    backgroundColor: '#e74c3c',
    padding: '6px 14px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontSize: '0.95rem',
  },
  logoutBtn: {
    background: 'transparent',
    color: '#ecf0f1',
    border: '1px solid #ecf0f1',
    padding: '5px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};

export default Navbar;
