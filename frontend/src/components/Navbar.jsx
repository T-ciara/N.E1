import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdLogout, MdLightMode, MdDarkMode, MdMenu } from 'react-icons/md';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authApi } from '../services/api';

const titles = {
  '/dashboard':    { title: 'Dashboard',    sub: 'Overview of your fire safety system' },
  '/extinguishers':{ title: 'Extinguishers',sub: 'Manage fire extinguisher inventory' },
  '/inspections':  { title: 'Inspections',  sub: 'Schedule and track inspections' },
  '/maintenance':  { title: 'Maintenance',  sub: 'Log and review maintenance activities' },
  '/reports':      { title: 'Reports',      sub: 'Real-time analytics and exports' },
  '/users':        { title: 'Users',        sub: 'Manage system users' },
  '/profile':      { title: 'Profile',      sub: 'Your account settings' },
};

const Navbar = ({ onMenuClick }) => {
  const { user, token, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const page = titles[location.pathname] || { title: 'TZW LTD', sub: '' };

  const handleLogout = async () => {
    try { await authApi.post('/api/auth/logout'); } catch {}
    logout();
    navigate('/login');
  };

  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '?';

  return (
    <header className="navbar">
      <div className="flex-center">
        <button
          onClick={onMenuClick}
          style={{
            display: 'none',
            background: 'none', border: '1px solid var(--border)',
            borderRadius: 8, padding: '7px 8px',
            color: 'var(--text-secondary)', fontSize: 20,
            cursor: 'pointer', marginRight: 12,
            alignItems: 'center', justifyContent: 'center',
          }}
          className="hamburger-btn"
        >
          <MdMenu />
        </button>
        <div>
          <div className="navbar-title">{page.title}</div>
          <div className="navbar-subtitle">{page.sub}</div>
        </div>
      </div>
      <div className="navbar-right">
        <div className="navbar-user">
          <div className="navbar-avatar">{initials}</div>
          <div>
            <div className="navbar-name">{user?.firstName} {user?.lastName}</div>
            <div className="navbar-role">{user?.role}</div>
          </div>
        </div>
        <NotificationBell />
        <button
          onClick={toggle}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            background: 'none',
            border: '1px solid var(--border)',
            borderRadius: '40px',
            padding: '8px 14px',
            color: 'var(--text-secondary)',
            fontSize: 18,
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            transition: 'var(--transition)',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--fire)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
        >
          {isDark ? <MdLightMode /> : <MdDarkMode />}
        </button>
        <button className="btn-logout" onClick={handleLogout}>
          <MdLogout /> Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
