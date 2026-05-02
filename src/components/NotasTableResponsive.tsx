import React, { useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useNotasOptimization } from './useNotasOptimization';
import './styles/NotasTableResponsive.css';

interface NotasTableResponsiveProps {
  notas: any[];
  selectedCourses: string[];
  cursos: any[];
  searchTerm?: string;
  sortBy?: 'nome' | 'media';
  minGrade?: number;
  onCourseClick?: (courseId: string) => void;
}

export default function NotasTableResponsive({
  notas = [],
  selectedCourses = [],
  cursos = [],
  searchTerm = '',
  sortBy = 'nome',
  minGrade = 0,
  onCourseClick,
}: NotasTableResponsiveProps) {
  
  const parentRef = useRef<HTMLDivElement>(null);

  // Usar hook de otimização
  const {
    processedNotas,
    cursosMap,
    getGradeColor,
    shouldVirtualize,
    totalRecords,
    filteredRecords,
  } = useNotasOptimization(
    notas,
    selectedCourses,
    cursos,
    searchTerm,
    sortBy,
    minGrade,
    { virtualizeThreshold: 100, debounceMs: 300 }
  );

  // Limite de colunas visíveis
  const MAX_VISIBLE_COLS = 6;
  const visibleCourses = selectedCourses.slice(0, MAX_VISIBLE_COLS);
  const hiddenCount = selectedCourses.length - MAX_VISIBLE_COLS;

  // Virtualização para listas grandes
  const rowVirtualizer = useVirtualizer({
    count: processedNotas.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 10, // Renderizar linhas extras para melhor UX
    enabled: shouldVirtualize, // Apenas virtualize se necessário
  });

  // Empty states
  if (!Array.isArray(notas) || notas.length === 0) {
    return (
      <div className="table-empty-state">
        <div className="empty-icon">📚</div>
        <p>Nenhuma nota disponível</p>
        <small>Selecione cursos para visualizar notas</small>
      </div>
    );
  }

  if (selectedCourses.length === 0) {
    return (
      <div className="table-empty-state">
        <div className="empty-icon">📋</div>
        <p>Nenhum curso selecionado</p>
        <small>Use o seletor acima para escolher cursos</small>
      </div>
    );
  }

  if (processedNotas.length === 0) {
    return (
      <div className="table-empty-state">
        <div className="empty-icon">🔍</div>
        <p>Nenhum resultado encontrado</p>
        <small>Ajuste seus filtros ou busca</small>
      </div>
    );
  }

  // Render da tabela
  return (
    <div className="notas-table-responsive">
      {/* STATS */}
      <div className="table-stats">
        <div className="stat">
          <span className="stat-label">Total:</span>
          <span className="stat-value">{totalRecords}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Exibindo:</span>
          <span className="stat-value">{filteredRecords}</span>
        </div>
        {hiddenCount > 0 && (
          <div className="stat">
            <span className="stat-label">Cursos:</span>
            <span className="stat-value">{selectedCourses.length} (+{hiddenCount})</span>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="table-container">
        {/* DESKTOP: TABLE VIEW */}
        <div className="table-view-desktop">
          {/* HEADER */}
          <div className="table-header virtual-row">
            <div className="cell cell-nome">
              <strong>Nome</strong>
            </div>
            <div className="cell cell-media">
              <strong>Média</strong>
            </div>

            {visibleCourses.map((courseId) => (
              <div 
                key={courseId} 
                className="cell cell-grade"
                onClick={() => onCourseClick?.(courseId)}
                role="button"
                tabIndex={0}
              >
                <strong title={cursosMap[courseId]}>
                  {cursosMap[courseId]}
                </strong>
              </div>
            ))}

            {hiddenCount > 0 && (
              <div className="cell cell-more">
                <strong>+{hiddenCount}</strong>
              </div>
            )}
          </div>

          {/* ROWS */}
          <div
            ref={parentRef}
            className="table-rows"
          >
            {shouldVirtualize ? (
              // VIRTUALIZADO
              <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const residente = processedNotas[virtualRow.index];
                  if (!residente) return null;

                  return (
                    <div
                      key={virtualRow.key}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className="virtual-row"
                    >
                      <div className="cell cell-nome">{residente.nome}</div>

                      <div className={`cell cell-media ${getGradeColor(residente.mediaGeralSelecionada)}`}>
                        {residente.mediaGeralSelecionada.toFixed(2)}
                      </div>

                      {visibleCourses.map((courseId) => {
                        const dado = residente?.notasMap?.[courseId];
                        return (
                          <div key={courseId} className="cell cell-grade">
                            {dado ? (
                              <span className={`grade-badge ${getGradeColor(Number(dado.media))}`}>
                                {dado.media}
                              </span>
                            ) : (
                              <span className="grade-empty">-</span>
                            )}
                          </div>
                        );
                      })}

                      {hiddenCount > 0 && (
                        <div className="cell cell-more">...</div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              // NÃO VIRTUALIZADO (poucos registros)
              <>
                {processedNotas.map((residente, idx) => (
                  <div key={`${residente.id}-${idx}`} className="virtual-row">
                    <div className="cell cell-nome">{residente.nome}</div>

                    <div className={`cell cell-media ${getGradeColor(residente.mediaGeralSelecionada)}`}>
                      {residente.mediaGeralSelecionada.toFixed(2)}
                    </div>

                    {visibleCourses.map((courseId) => {
                      const dado = residente?.notasMap?.[courseId];
                      return (
                        <div key={courseId} className="cell cell-grade">
                          {dado ? (
                            <span className={`grade-badge ${getGradeColor(Number(dado.media))}`}>
                              {dado.media}
                            </span>
                          ) : (
                            <span className="grade-empty">-</span>
                          )}
                        </div>
                      );
                    })}

                    {hiddenCount > 0 && (
                      <div className="cell cell-more">...</div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* MOBILE: CARD VIEW */}
        <div className="table-view-mobile">
          {processedNotas.slice(0, 50).map((residente, idx) => (
            <div key={`${residente.id}-${idx}`} className="card-resident">
              <div className="card-header">
                <h4 className="card-name">{residente.nome}</h4>
                <div className={`card-media ${getGradeColor(residente.mediaGeralSelecionada)}`}>
                  {residente.mediaGeralSelecionada.toFixed(2)}
                </div>
              </div>

              <div className="card-courses">
                {visibleCourses.map((courseId) => {
                  const dado = residente?.notasMap?.[courseId];
                  return (
                    <div key={courseId} className="card-course-item">
                      <span className="course-name">{cursosMap[courseId]}</span>
                      {dado ? (
                        <span className={`grade-badge ${getGradeColor(Number(dado.media))}`}>
                          {dado.media}
                        </span>
                      ) : (
                        <span className="grade-empty">-</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {processedNotas.length > 50 && (
            <div className="card-load-more">
              Mostrando 50 de {processedNotas.length}
            </div>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <div className="table-footer">
        <small>
          {shouldVirtualize ? '📊 Modo virtualizado' : ''}
          {filteredRecords > 0 && ` • Mostrando ${filteredRecords} de ${totalRecords}`}
        </small>
      </div>
    </div>
  );
}
