import { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useNotasOptimization } from '../hooks/useNotasOptimization';
import '../styles/NotasTableResponsive.css';

export default function NotasTableResponsive({
  notas = [],
  selectedCourses = [],
  cursos = [],
  searchTerm = '',
  sortBy = 'nome',
  minGrade = 0,
  statusFilter = 'todos',
  onCourseClick,
}) {

  const parentRef = useRef(null);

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
    statusFilter
  );

  // ORDEM DOS CURSOS
  const orderedCourses = useMemo(() => {
    return [...selectedCourses].sort((a, b) => {
      const nomeA = cursosMap?.[String(a)] || '';
      const nomeB = cursosMap?.[String(b)] || '';
      return nomeA.localeCompare(nomeB);
    });
  }, [selectedCourses, cursosMap]);

  const visibleCourses = orderedCourses;

  // TAMANHO DAS COLUNAS
  const colWidth = useMemo(() => {
    const screenWidth = window.innerWidth;
    const totalCols = selectedCourses.length + 2;
    const calculated = Math.floor(screenWidth / totalCols);
    return Math.max(120, Math.min(220, calculated));
  }, [selectedCourses.length]);

  // 🔥 GRID ÚNICO (CHAVE DO ALINHAMENTO)
  const gridTemplate = useMemo(() => {
    return `250px 120px repeat(${visibleCourses.length}, ${colWidth}px)`;
  }, [visibleCourses.length, colWidth]);

  // VIRTUALIZAÇÃO
  const rowVirtualizer = useVirtualizer({
    count: processedNotas.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 10,
    enabled: shouldVirtualize,
  });

  if (!notas.length) return <div>Nenhuma nota disponível</div>;
  if (!selectedCourses.length) return <div>Selecione cursos</div>;
  if (!processedNotas.length) return <div>Nenhum resultado</div>;

  return (
    <div className="notas-table-responsive">

      <div className="table-stats">
        <span>Total: <b>{totalRecords}</b></span>
        <span>Exibindo: <b>{filteredRecords}</b></span>
        <span>Cursos: {visibleCourses.length}</span>
      </div>

      <div className="table-container">

        {/* 🔥 HEADER */}
        <div
          className="table-header"
          style={{
            display: 'grid',
            gridTemplateColumns: gridTemplate,
            width: 'max-content'
          }}
        >
          <div className="cell cell-nome"><strong>Nome</strong></div>
          <div className="cell cell-media"><strong>Média</strong></div>

          {visibleCourses.map((courseId) => {
            const nomeCurso = cursosMap?.[String(courseId)] || '';

            return (
              <div
                key={courseId}
                className="cell header-cell"
                data-title={nomeCurso}
                onClick={() => onCourseClick?.(courseId)}
              >
                <span className="course-title">{nomeCurso}</span>
              </div>
            );
          })}
        </div>

        {/* 🔥 ROWS */}
        <div ref={parentRef} className="table-rows">

          {shouldVirtualize ? (
            <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const residente = processedNotas[virtualRow.index];
                if (!residente) return null;

                return (
                  <div
                    key={virtualRow.key}
                    className={`virtual-row ${virtualRow.index % 2 === 0 ? 'row-even' : 'row-odd'}`}
                    style={{
                      position: 'absolute',
                      transform: `translateY(${virtualRow.start}px)`,
                      display: 'grid',
                      gridTemplateColumns: gridTemplate,
                      width: 'max-content'
                    }}
                  >
                    <div className="cell cell-nome">
                      {residente.nome || '-'}
                    </div>

                    <div className={`cell cell-media ${getGradeColor(residente.mediaGeralSelecionada)}`}>
                      {Number.isFinite(Number(residente.mediaGeralSelecionada))
                        ? Number(residente.mediaGeralSelecionada).toFixed(2)
                        : '–'}
                    </div>

                    {visibleCourses.map((courseId) => {
                      const courseName = cursosMap[String(courseId)];
                      const dado = residente?.[courseName] || { media: null };
                      const valor = Number(dado.media);

                      return (
                        <div key={courseId} className="cell cell-grade">
                          {Number.isFinite(valor) ? (
                            <span className={`grade-badge ${getGradeColor(valor)}`}>
                              {valor.toFixed(2)}
                            </span>
                          ) : (
                            <span className="grade-empty">–</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : (
            processedNotas.map((residente, idx) => (
              <div
                key={idx}
                className={`virtual-row ${idx % 2 === 0 ? 'row-even' : 'row-odd'}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: gridTemplate,
                  width: 'max-content'
                }}
              >
                <div className="cell cell-nome">
                  {residente.nome || '-'}
                </div>

                <div className={`cell cell-media ${getGradeColor(residente.mediaGeralSelecionada)}`}>
                  {Number.isFinite(Number(residente.mediaGeralSelecionada))
                    ? Number(residente.mediaGeralSelecionada).toFixed(2)
                    : '–'}
                </div>

                {visibleCourses.map((courseId) => {
                  const courseName = cursosMap[String(courseId)];
                  const dado = residente?.[courseName] || { media: null };
                  const valor = Number(dado.media);

                  return (
                    <div key={courseId} className="cell cell-grade">
                      {Number.isFinite(valor) ? (
                        <span className={`grade-badge ${getGradeColor(valor)}`}>
                          {valor.toFixed(2)}
                        </span>
                      ) : (
                        <span className="grade-empty">–</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}

        </div>
      </div>

      <div className="table-footer">
        <small>
          {shouldVirtualize ? '📊 Virtualizado • ' : ''}
          {filteredRecords} de {totalRecords}
        </small>
      </div>
    </div>
  );
}