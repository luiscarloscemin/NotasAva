import React, { useMemo } from 'react';
import '../styles/FilterPanel.css';

interface FilterPanelProps {
  cursos: any[];
  notas: any[];
  selectedCourses: string[];
  onSearchChange: (search: string) => void;
  onCoursesChange: (courses: string[]) => void;
}

export default function FilterPanel({
  cursos = [],
  notas = [],
  selectedCourses = [],
  onSearchChange,
  onCoursesChange,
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

      {/* Busca */}
      <div className="filter-section">
        <label className="filter-label">🔍 Buscar Residente</label>
        <input
          type="text"
          className="filter-input"
          placeholder="Nome do residente..."
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
      </div>

    </div>
  );
}