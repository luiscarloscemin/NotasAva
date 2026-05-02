import React from 'react';
import '../styles/Sidebar.css';

interface SidebarProps {
  isOpen: boolean;
  activeMenu: 'dashboard' | 'notas' | 'relatorios';
  onMenuChange: (menu: 'dashboard' | 'notas' | 'relatorios') => void;
  onLogout: () => void;
}

export default function Sidebar({ isOpen, activeMenu, onMenuChange, onLogout }: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-content">
        <div className="sidebar-header">
          <h2>Menu</h2>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeMenu === 'dashboard' ? 'active' : ''}`}
            onClick={() => onMenuChange('dashboard')}
          >
            <span className="icon">📊</span>
            <span className="label">Dashboard</span>
          </button>

          <button
            className={`nav-item ${activeMenu === 'notas' ? 'active' : ''}`}
            onClick={() => onMenuChange('notas')}
          >
            <span className="icon">📝</span>
            <span className="label">Notas</span>
          </button>

          <button
            className={`nav-item ${activeMenu === 'relatorios' ? 'active' : ''}`}
            onClick={() => onMenuChange('relatorios')}
          >
            <span className="icon">📈</span>
            <span className="label">Relatórios</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>
            <span className="icon">🚪</span>
            <span className="label">Sair</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
