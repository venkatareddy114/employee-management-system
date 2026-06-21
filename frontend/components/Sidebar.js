import React from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const avatarColors = ['', 'green', 'orange', 'purple', 'red'];
const pick = name => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

export default function Sidebar({ page, setPage, navItems }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">E</div>
        <div className="sidebar-brand-name">EM<span>S</span></div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Navigation</div>
        {navItems.map(item => (
          <div key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}>
            <item.icon size={16} />
            {item.label}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className={`avatar sm ${pick(user?.name)}`}>{user?.avatar}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ padding: '5px 8px', fontSize: 11 }} onClick={handleLogout}>
            Out
          </button>
        </div>
      </div>
    </aside>
  );
}