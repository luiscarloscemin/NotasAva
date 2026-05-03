import { useState } from 'react';
import Login from './Login';
import Sidebar from './components/Sidebar';
import NotasPanel from './components/NotasPanel';
import { useMoodleAPI } from './hooks/useMoodleAPI';
import './styles/App.css';

function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('moodle_token')
  );

  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'notas' | 'relatorios'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const {
    programas,
    anos,
    cursos,
    notas,
    selectedCourses,
    loadingProgramas,
    loadingAnos,
    loadingCursos,
    loadingNotas,
    buscarProgramas,
    buscarAnos,
    buscarCursos,
    toggleCurso
  } = useMoodleAPI(token);

  const loading =
    loadingProgramas ||
    loadingAnos ||
    loadingCursos ||
    loadingNotas;

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    window.location.reload();
  };

  if (!token) {
    return (
      <Login
        onLoginSuccess={(t) => {
          localStorage.setItem('moodle_token', t);
          setToken(t);
        }}
      />
    );
  }

  return (
    <div className="app-container">
      <Sidebar
        isOpen={sidebarOpen}
        activeMenu={activeMenu}
        onMenuChange={setActiveMenu}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <header className="app-header">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <h1>Acompanhamento de Notas</h1>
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
              buscarProgramas={buscarProgramas}
              buscarAnos={buscarAnos}
              buscarCursos={buscarCursos}
              toggleCurso={toggleCurso}
            />
          )}

          {activeMenu === 'dashboard' && (
            <div className="panel">
              <h2>Dashboard</h2>
              <p>Bem-vindo ao sistema.</p>
            </div>
          )}

          {activeMenu === 'relatorios' && (
            <div className="panel">
              <h2>Relatórios</h2>
              <p>Em desenvolvimento</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;