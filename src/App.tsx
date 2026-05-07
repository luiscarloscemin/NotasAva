import { useState, useEffect } from 'react';
import Login from './Login';
import Sidebar from './components/Sidebar';
import NotasPanel from './components/NotasPanel';
import { useMoodleAPI } from './hooks/useMoodleAPI';
import EnviosPanel from './components/EnviosPanel';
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
    selectedCourses, // 👈 continua sendo usado em NOTAS
    loadingProgramas,
    loadingAnos,
    loadingCursos,
    loadingNotas,
    buscarProgramas,
    buscarAnos,
    buscarCursos,
    toggleCurso // 👈 continua sendo usado em NOTAS
  } = useMoodleAPI(token);

  const loading =
    loadingProgramas ||
    loadingAnos ||
    loadingCursos ||
    loadingNotas;

  // 🔥 NOVO ESTADO (ISOLADO PARA RELATÓRIOS)
  const [selectedCoursesRel, setSelectedCoursesRel] = useState<string[]>([]);

  const toggleCursoRel = (curso: string) => {
    setSelectedCoursesRel((prev) =>
      prev.includes(curso)
        ? prev.filter((c) => c !== curso)
        : [...prev, curso]
    );
  };

  // 🔥 CARREGA PROGRAMAS
  useEffect(() => {
    if (token) {
      buscarProgramas();
    }
  }, [token]);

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
        

        <div className="content-wrapper">

          {/* ✅ NOTAS (SEM ALTERAÇÃO) */}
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

          {/* 🔥 RELATÓRIOS (AGORA INDEPENDENTE) */}
          {activeMenu === 'relatorios' && (
            <EnviosPanel
             
              programas={programas}
              anos={anos}
              cursos={cursos}
              notas={notas}
              selectedCourses={selectedCoursesRel}   // 👈 AGORA SEPARADO
              loading={loading}
              buscarProgramas={buscarProgramas}
              buscarAnos={buscarAnos}
              buscarCursos={buscarCursos}
              toggleCurso={toggleCursoRel}           // 👈 AGORA SEPARADO
            />
          )}

        </div>
      </main>
    </div>
  );
}

export default App;