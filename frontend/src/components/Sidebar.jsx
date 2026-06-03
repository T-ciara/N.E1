import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdDashboard, MdMenuOpen, MdMenu, MdBarChart, MdPeople, MdPerson, MdBuild, MdAssignment } from 'react-icons/md';
import { FaFireExtinguisher } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: <MdDashboard />, label: 'Dashboard' },
  { to: '/extinguishers', icon: <FaFireExtinguisher />, label: 'Extinguishers' },
  { to: '/inspections', icon: <MdAssignment />, label: 'Inspections' },
  { to: '/maintenance', icon: <MdBuild />, label: 'Maintenance' },
  { to: '/reports', icon: <MdBarChart />, label: 'Reports' },
];

const Sidebar = ({ collapsed, onToggle, mobileOpen, onMobileClose }) => {
  const { isAdmin } = useAuth();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-logo">
        <span className="logo-icon">🧯</span>
        {!collapsed && (
          <div>
            <div className="logo-text">TZW LTD</div>
            <div className="logo-sub">Fire Safety</div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {!collapsed && <div className="nav-section-label">Main Menu</div>}
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={collapsed ? item.label : ''}
            onClick={onMobileClose}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && item.label}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            {!collapsed && <div className="nav-section-label" style={{ marginTop: 16 }}>Admin</div>}
            <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={collapsed ? 'Users' : ''}>
              <span className="nav-icon"><MdPeople /></span>
              {!collapsed && 'Users'}
            </NavLink>
          </>
        )}

        {!collapsed && <div className="nav-section-label" style={{ marginTop: 16 }}>Account</div>}
        <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={collapsed ? 'Profile' : ''}>
          <span className="nav-icon"><MdPerson /></span>
          {!collapsed && 'Profile'}
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-toggle" onClick={onToggle} title="Toggle sidebar">
          {collapsed ? <MdMenu /> : <MdMenuOpen />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
