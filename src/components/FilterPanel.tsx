import React, { useMemo } from 'react';
import '../styles/FilterPanel.css';

interface FilterPanelProps {
  cursos: any[];
  notas: any[];
  selectedCourses: string[];
  onSearchChange: (search: string) => void;
  onSortChange: (sort: 'nome' | 'media') => void;
  onMinGradeChange: (grade: number) => void;
  onCoursesChange: (courses: string[]) => void;
}

export default function FilterPanel({
  cursos = [],
  notas = [],
  selectedCourses = [],
  onSearchChange,
  onSortChange,
  onMinGradeChange,
  onCoursesChange,
}: FilterPanelProps) {
  const stats = useMemo(() => {
    if (!Array.isArray(notas) || notas.length === 0) {
      return { total: 0, mediaGeral: 0, comNotas: 0 };
    }

    const total = notas.length;
    let somaMedias = 0;
    let comNotas = 0;

    notas.forEach((residente: any) => {
      if (residente && typeof residente === 'object') {
        let soma = 0;
        let count = 0;

        Object.keys(residente).forEach((key: string) => {
          if (key !== 'nome' && residente[key]?.media) {
            const media = parseFloat(residente[key].media);
            if (!isNaN(media)) {
              soma += media;
              count++;
            }
          }
        });

        if (count > 0) {
          somaMedias += soma / count;
          comNotas++;
        }
      }
    });

    return {
      total,
      mediaGeral: comNotas > 0 ? (somaMedias / comNotas).toFixed(2) : '0.00',
      comNotas,
    };
  }, [notas]);

  const toggleCurso = (cursoId: string) => {
    const newCourses = selectedCourses.includes(cursoId)
      ? selectedCourses.filter((id: string) => id !== cursoId)
      : [...selectedCourses, cursoId];
    onCoursesChange(newCourses);
  };

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filtros</h3>
      </div>

      {/* Estatísticas */}
      <div className="stats-box">
        <div className="stat-item">
          <div className="stat-label">Total de Residentes</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-item">
          <div className="stat-label">Média Geral</div>
          <div className="stat-value">{stats.mediaGeral}</div>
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

      {/* Ordenação */}
      <div className="filter-section">
        <label className="filter-label">↕️ Ordenar Por</label>
        <div className="sort-buttons">
          <button
            className="sort-btn"
            onClick={() => onSortChange?.('nome')}
          >
            Nome (A-Z)
          </button>
          <button
            className="sort-btn"
            onClick={() => onSortChange?.('media')}
          >
            Média (↓)
          </button>
        </div>
      </div>

      {/* Filtro de Nota Mínima */}
      <div className="filter-section">
        <label className="filter-label">📊 Nota Mínima</label>
        <input
          type="number"
          className="filter-input"
          placeholder="Ex: 7.0"
          min="0"
          max="10"
          step="0.5"
          onChange={(e) => onMinGradeChange?.(parseFloat(e.target.value) || 0)}
        />
      </div>

    </div>
  );
}
