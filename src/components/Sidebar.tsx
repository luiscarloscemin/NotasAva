import React from 'react';
import '../styles/Sidebar.css';
import logo from '../assets/logo.jpg'; // 👈 coloque sua imagem aqui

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

        {/* HEADER COM LOGO */}
        <div className="sidebar-header">
          <div className="logo">
            <img src={logo} alt="Logo Inova APS" />
            {isOpen && <h2>LABINOVAAPS</h2>}
          </div>
        </div>

        {/* MENU */}
        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeMenu === 'dashboard' ? 'active' : ''}`}
            onClick={() => onMenuChange('dashboard')}
          >
            <span className="icon">📊</span>
            {isOpen && <span className="label">Dashboard</span>}
          </button>

          <button
            className={`nav-item ${activeMenu === 'notas' ? 'active' : ''}`}
            onClick={() => onMenuChange('notas')}
          >
            <span className="icon">📝</span>
            {isOpen && <span className="label">Notas</span>}
          </button>

          <button
            className={`nav-item ${activeMenu === 'relatorios' ? 'active' : ''}`}
            onClick={() => onMenuChange('relatorios')}
          >
            <span className="icon">📈</span>
            {isOpen && <span className="label">Relatórios</span>}
          </button>
        </nav>

        {/* FOOTER */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>
            <span className="icon">🚪</span>
            {isOpen && <span className="label">Sair</span>}
          </button>
        </div>

      </div>
    </aside>
  );
}