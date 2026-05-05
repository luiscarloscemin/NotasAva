import { useState, useEffect } from 'react';
import FilterPanel from './FilterPanel';
import CourseSelector from './CourseSelector';
import NotasTableResponsive from './NotasTableResponsive';
import '../styles/NotasPanel.css';
import '../styles/App.css';

interface NotasPanelProps {
  token: string | null;
  programas: any[];
  anos: any[];
  cursos: any[];
  notas: any[];
  selectedCourses: string[];
  loading: boolean;

  buscarProgramas: (id: number) => void;
  buscarAnos: (id: number) => void;
  buscarCursos: (id: number) => void;
  toggleCurso: (id: string) => void;
}

const NotasPanel = ({
  programas,
  anos,
  cursos,
  notas,
  selectedCourses,
  loading,
  buscarProgramas,
  buscarAnos,
  buscarCursos,
  toggleCurso
}: NotasPanelProps) => {

  useEffect(() => {
    buscarProgramas(14);
  }, [buscarProgramas]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<
    'nome_asc' | 'nome_desc' | 'media_asc' | 'media_desc'
  >('nome_asc');
  const [minGrade, setMinGrade] = useState(0);

  // 🔥 NOVO: filtro de status
  const [statusFilter, setStatusFilter] = useState<'todos' | 'ativos' | 'suspensos'>('todos');

  return (
    <div className="notas-panel">

      <div className="cascade-selectors">
        <h2>📋 Seleção de Cursos</h2>

        <div className="selectors-header">

          <select onChange={(e) => buscarAnos(Number(e.target.value))}>
            <option value="">Selecione a Turma...</option>
            {programas.map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {anos.length > 0 && (
            <select onChange={(e) => buscarCursos(Number(e.target.value))}>
              <option value="">Selecione o Ano...</option>
              {anos.map((a: any) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          )}

          <button
            className="btn-clear"
            onClick={() => {
              selectedCourses.forEach((id) => toggleCurso(id));
            }}
          >
            Limpar
          </button>

        </div>

        {loading && (
          <div className="loading-info">
            ⏳ Carregando informações...
          </div>
        )}

        {cursos.length > 0 && (
          <CourseSelector
            cursos={cursos}
            selectedCourses={selectedCourses}
            setSelectedCourses={(ids: string[]) => {
              ids.forEach((id) => {
                if (!selectedCourses.includes(id)) {
                  toggleCurso(id);
                }
              });

              selectedCourses.forEach((id) => {
                if (!ids.includes(id)) {
                  toggleCurso(id);
                }
              });
            }}
          />
        )}
      </div>

      {selectedCourses.length > 0 && (
        <div className="content-container">

          {/* 🔥 FILTROS */}
          <div className="filters-top">
            <FilterPanel
              notas={notas}
              cursos={cursos}
              selectedCourses={selectedCourses}
              onSearchChange={setSearchTerm}
              onSortChange={setSortBy}
              onMinGradeChange={setMinGrade}
              onCoursesChange={(ids: string[]) => {
                ids.forEach((id) => toggleCurso(id));
              }}

              // 🔥 NOVO
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
            />
          </div>

          {/* 🔥 TABELA */}
          <NotasTableResponsive
            notas={notas}
            selectedCourses={selectedCourses}
            cursos={cursos}
            searchTerm={searchTerm}
            sortBy={sortBy}
            minGrade={minGrade}
            statusFilter={statusFilter} // 🔥 NOVO
          />

        </div>
      )}

    </div>
  );
};

export default NotasPanel;