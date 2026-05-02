import React, { useState, useEffect } from 'react';
import Login from './Login';
import Sidebar from './components/Sidebar';
import NotasPanel from './components/NotasPanel';
import { useMoodleAPI } from './hooks/useMoodleAPI';
import './styles/App.css';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('moodle_token'));
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'notas' | 'relatorios'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { programas, anos, cursos, notas, selectedCourses, loading } = useMoodleAPI(token);

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    window.location.reload();
  };

  if (!token) {
    return <Login onLoginSuccess={(t) => { 
      localStorage.setItem('moodle_token', t);
      setToken(t);
    }} />;
  }

  return (
    <div className="app-container">
      <Sidebar 
        isOpen={sidebarOpen} 
        activeMenu={activeMenu}
        onMenuChange={setActiveMenu}
        onLogout={handleLogout}
      />
      
      <main className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <header className="app-header">
          <button 
            className="hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <h1>Sistema de Notas - Residências Fiocruz</h1>
        </header>

        <div className="content-wrapper">
          {activeMenu === 'notas' && (
            <NotasPanel 
              programas={programas}
              anos={anos}
              cursos={cursos}
              notas={notas}
              selectedCourses={selectedCourses}
              loading={loading}
              token={token}
            />
          )}
          
          {activeMenu === 'dashboard' && (
            <div className="panel">
              <h2>Dashboard</h2>
              <p>Bem-vindo ao Sistema de Notas. Acesse "Notas" no menu para visualizar e filtrar as notas.</p>
            </div>
          )}

          {activeMenu === 'relatorios' && (
            <div className="panel">
              <h2>Relatórios</h2>
              <p>Seção de relatórios em desenvolvimento.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
