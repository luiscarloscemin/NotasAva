import React, { useMemo } from 'react';
import '../styles/FilterPanel.css';

interface FilterPanelProps {
  cursos: any[];
  notas: any[];
  selectedCourses: string[];
  onSearchChange: (search: string) => void;
  onCoursesChange: (courses: string[]) => void;

  statusFilter: string;
  onStatusChange: (status: string) => void;
}

export default function FilterPanel({
  cursos = [],
  notas = [],
  selectedCourses = [],
  onSearchChange,
  onCoursesChange,
  statusFilter,
  onStatusChange,
}: FilterPanelProps) {

  const total = useMemo(() => {
    return Array.isArray(notas) ? notas.length : 0;
  }, [notas]);

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filtros</h3>
      </div>

      {/* Estatísticas */}
      <div className="stats-box">
        <div className="stat-item">
          <div className="stat-label">Total de Residentes</div>
          <div className="stat-value">{total}</div>
        </div>
      </div>

      {/* 🔍 BUSCA POR NOME (RESTAURADO) */}
      <div className="filter-section">
        <label className="filter-label">🔍 Buscar Residente</label>
        <input
          type="text"
          className="filter-input"
          placeholder="Nome do residente..."
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* 🔥 FILTRO DE STATUS */}
      <div className="filter-section">
        <label className="filter-label">Status</label>
        <select
          className="filter-input"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="todos">Todos</option>
          <option value="ativos">Ativos</option>
          <option value="suspensos">Suspensos</option>
        </select>
      </div>

    </div>
  );
}