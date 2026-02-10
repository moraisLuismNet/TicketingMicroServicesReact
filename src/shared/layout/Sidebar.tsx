import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

import logo from '../../assets/logo.jpg';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
  adminOnly?: boolean;
  staffOnly?: boolean;
}

export const Sidebar: React.FC = () => {
  const { isAgent, isAdmin } = useAuth();

  const allMenuItems: MenuItem[] = [
    { icon: '🎫', label: 'Tickets', route: '/tickets' },
    { icon: '👥', label: 'Users', route: '/clients', staffOnly: true },
    { icon: '👨‍💼', label: 'Agents', route: '/team', adminOnly: true },
    { icon: '📊', label: 'Audit Logs', route: '/audit-logs', adminOnly: true }
  ];

  const menuItems = allMenuItems.filter(item => {
    if (item.adminOnly) return isAdmin;
    if (item.staffOnly) return isAgent;
    return true;
  });

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={logo} alt="Ticketing Logo" className="logo-img" style={{ height: '40px' }} />
      </div>
      
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item) => (
            <li key={item.route} className="nav-item">
              <NavLink
                to={item.route}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};