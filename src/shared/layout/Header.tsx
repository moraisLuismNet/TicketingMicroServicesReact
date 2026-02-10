import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import logo from '../../assets/logo.jpg';

export const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-brand">
          <img src={logo} alt="Ticketing Logo" className="header-logo" style={{ height: '30px', marginRight: '10px' }} />
          <h1 className="header-title">Ticketing System</h1>
        </div>
        
        {isAuthenticated && (
          <div className="header-user">
            {user ? (
              <div className="user-info">
                <div className="user-details">
                  <div className="user-name">{user.fullName}</div>
                  {user.email !== user.fullName && (
                    <div className="user-email" style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>
                      {user.email}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="user-info">
                <span className="user-name">Welcome</span>
              </div>
            )}
            <button className="btn btn-primary btn-sm" onClick={logout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};