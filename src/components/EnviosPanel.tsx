import { useMemo, useState, useEffect, useRef } from 'react';
import {
  FiFilter,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiChevronDown,
  FiX,
  FiLayers
} from 'react-icons/fi';

import '../styles/EnviosPanel.css';

interface Props {
  programas: any[];
  anos: any[];
  cursos: any[];
  selectedCourses: string[];
  loading: boolean;
  buscarProgramas: () => void;
  buscarAnos: (programa: string) => void;
  buscarCursos: (ano: string) => void;
  toggleCurso: (curso: string) => void;
}

export default function EnviosPanel({
  programas,
  anos,
  cursos,
  selectedCourses,
  loading,
  buscarProgramas,
  buscarAnos,
  buscarCursos,
  toggleCurso
}: Props) {

  const [onlyPendentes, setOnlyPendentes] = useState(false);
  const [openCursos, setOpenCursos] = useState(false);
  const [dados, setDados] = useState<any[]>([]);
  const [hideNotas, setHideNotas] = useState(false);

  const [selectedPrograma, setSelectedPrograma] = useState('');
  const [selectedAno, setSelectedAno] = useState('');
  const [statusAluno, setStatusAluno] = useState('todos');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // fechar dropdown
  useEffect(() => {

    function handleClickOutside(event: any) {

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpenCursos(false);
      }

    }

    document.addEventListener('mousedown', handleClickOutside);

    return () =>
      document.removeEventListener('mousedown', handleClickOutside);

  }, []);

  // carregar programas
  useEffect(() => {

    if (!programas?.length)
      buscarProgramas();

  }, [programas, buscarProgramas]);

  // buscar API
  const buscarEnvios = async () => {

    try {

      const params = new URLSearchParams({
        token: '9f099fa03aaeff7100b4e0ffcc0891d2',
        courses: selectedCourses.join(','),
        search: ''
      });

      const res = await fetch(
        `https://labinovaaps.avafiocruz.com.br/custom_scripts/envios.php?${params}`
      );

      const json = await res.json();

      setDados(Array.isArray(json) ? json : []);

    } catch (e) {

      console.error('Erro ao buscar envios:', e);
      setDados([]);

    }

  };

  // atualizar
  useEffect(() => {

    if (selectedCourses.length > 0)
      buscarEnvios();
    else
      setDados([]);

  }, [selectedCourses]);

  // filtros
  const dadosFiltrados = useMemo(() => {

    const palavrasBloqueadas = [
      'nota',
      'reunião',
      'tutoria',
      'lançamento',
      'final'
    ];

   return dados.filter((item) => {

    const isPendente =
      item.envio === 'Não enviado' ||
      item.avaliacao === 'Não avaliado';

    const nomeAtividade =
      item.atividade
        ?.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const matchNotaFiltro =
      !hideNotas ||
      !palavrasBloqueadas.some((p) =>

        nomeAtividade.includes(
          p.normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
        )

      );

    const matchStatus =
      statusAluno === 'todos' ||
      item.status === statusAluno;

    if (onlyPendentes && !isPendente)
      return false;

    if (!matchStatus)
      return false;

    return matchNotaFiltro;

  });

  }, [
    dados,
    onlyPendentes,
    hideNotas,
    statusAluno
  ]);

  // resumo
  const resumo = useMemo(() => {

    const stats = {
      total: 0,
      enviados: 0,
      naoEnviados: 0,
      avaliados: 0,
      pendentes: 0
    };

    dadosFiltrados.forEach((item) => {

      stats.total++;

      if (item.envio === 'Enviado')
        stats.enviados++;
      else
        stats.naoEnviados++;

      if (item.avaliacao === 'Avaliado')
        stats.avaliados++;
      else
        stats.pendentes++;

    });

    return stats;

  }, [dadosFiltrados]);


  const limparFiltros = () => {

  setStatusAluno('todos');  
  setSelectedPrograma('');
  setSelectedAno('');
  setHideNotas(false);
  setOnlyPendentes(false);

  // remove todos os cursos selecionados
  selectedCourses.forEach((curso) => {
    toggleCurso(curso);
  });

  setDados([]);

};
  



  return (

    <div className="dashboard-wrapper">

      {/* HEADER */}

      <header className="dashboard-header">

        <div className="header-title">

          <h1>
            📋 Acompanhamento de Atividades
          </h1>

          <span className="badge-count">
            {dadosFiltrados.length} registros
          </span>

        </div>

        <div className="header-controls">

          <button
            className={`btn-filter ${onlyPendentes ? 'active' : ''}`}
            onClick={() =>
              setOnlyPendentes(!onlyPendentes)
            }
          >
            <FiFilter />

            {onlyPendentes
              ? 'Ver Todos'
              : 'Ver Pendentes'}
          </button>

        </div>

      </header>

      {/* KPIs */}

      <section className="stats-grid">

        <div className="stat-card blue">

          <div className="stat-icon">
            <FiLayers />
          </div>

          <div className="stat-info">
            <span className="stat-label">
              Total
            </span>

            <span className="stat-value">
              {resumo.total}
            </span>
          </div>

        </div>

        <div className="stat-card green">

          <div className="stat-icon">
            <FiCheckCircle />
          </div>

          <div className="stat-info">
            <span className="stat-label">
              Enviados
            </span>

            <span className="stat-value">
              {resumo.enviados}
            </span>
          </div>

        </div>

        <div className="stat-card yellow">

          <div className="stat-icon">
            <FiClock />
          </div>

          <div className="stat-info">
            <span className="stat-label">
              Pendentes
            </span>

            <span className="stat-value">
              {resumo.pendentes}
            </span>
          </div>

        </div>

        <div className="stat-card red">

          <div className="stat-icon">
            <FiAlertCircle />
          </div>

          <div className="stat-info">
            <span className="stat-label">
              Não enviados
            </span>

            <span className="stat-value">
              {resumo.naoEnviados}
            </span>
          </div>

        </div>

      </section>

      {/* FILTROS */}

      <section className="selection-panel">

        <div className="selectors-row">

          {/* PROGRAMA */}

          <div className="custom-select-group">

            <label>Programa</label>

            <select
              value={selectedPrograma}
              onChange={(e) => {

                setSelectedPrograma(
                  e.target.value
                );

                setSelectedAno('');

                buscarAnos(
                  e.target.value
                );

              }}
            >

              <option value="">
                Selecione...
              </option>

              {programas.map((p) => (

                <option
                  key={p.id}
                  value={p.id}
                >
                  {p.fullname || p.name}
                </option>

              ))}

            </select>

          </div>

          {/* ANO */}

          <div className="custom-select-group">

            <label>Ano</label>

            <select
              value={selectedAno}
              onChange={(e) => {

                setSelectedAno(
                  e.target.value
                );

                buscarCursos(
                  e.target.value
                );

              }}
            >

              <option value="">
                Selecione...
              </option>

              {anos.map((a) => (

                <option
                  key={a.id}
                  value={a.id}
                >
                  {a.fullname || a.name}
                </option>

              ))}

            </select>

          </div>

          {/* CURSOS */}

          <div
            className="custom-select-group"
            ref={dropdownRef}
          >

            <label>Cursos</label>

            <button
              className="multi-select-trigger"
              type="button"
              onClick={() =>
                setOpenCursos(!openCursos)
              }
            >

              {selectedCourses.length > 0
                ? `${selectedCourses.length} selecionados`
                : 'Escolher cursos'}

              <FiChevronDown />

            </button>

            {openCursos && (

              <div className="dropdown-content">

                {cursos.map((c) => (

                  <label
                    key={c.id}
                    className="checkbox-item"
                  >

                    <input
                      type="checkbox"
                      checked={selectedCourses.includes(
                        String(c.id)
                      )}
                      onChange={() =>
                        toggleCurso(
                          String(c.id)
                        )
                      }
                    />

                    <span>
                      {c.fullname}
                    </span>

                  </label>

                ))}

              </div>

            )}

          </div>

          {/* STATUS */}

            <div className="custom-select-group">

              <label>Status do aluno</label>

              <select
                value={statusAluno}
                onChange={(e) =>
                  setStatusAluno(e.target.value)
                }
              >

                <option value="todos">
                  Todos
                </option>

                <option value="ativo">
                  Ativos
                </option>

                <option value="suspenso">
                  Suspensos
                </option>

                <option value="inativo">
                  Inativos
                </option>

              </select>

            </div>

          {/* TOGGLE */}

          <div className="toggle-group">

            <label className="switch">

              <input
                type="checkbox"
                checked={hideNotas}
                onChange={() =>
                  setHideNotas(!hideNotas)
                }
              />

              <span className="slider"></span>

            </label>

            <span className="toggle-label">
              Ocultar reunião de tutoria
            </span>

          </div>
          <button
              type="button"
              className="clear-filters-btn"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>

        </div>

        {/* CHIPS */}

        {selectedCourses.length > 0 && (

          <div className="chips-container">

            {cursos
              .filter((c) =>
                selectedCourses.includes(
                  String(c.id)
                )
              )
              .map((c) => (

                <div
                  className="chip"
                  key={c.id}
                >

                  {c.fullname}

                  <FiX
                    onClick={() =>
                      toggleCurso(
                        String(c.id)
                      )
                    }
                  />

                </div>

              ))}

          </div>

        )}

      </section>

      {/* TABELA */}

      <main className="table-area">

        {selectedCourses.length === 0 ? (

          <div className="empty-state">

            <FiLayers size={50} />

            <p>
              Selecione um curso para carregar o relatório
            </p>

          </div>

        ) : (

          <div className="table-responsive">

            <table className="modern-table">

              <thead>

                <tr>
                  <th>Aluno</th>
                  <th>Curso / Atividade</th>
                  <th>Status</th>
                  <th>Envio</th>
                  <th>Avaliação</th>
                  <th>Nota</th>
                </tr>

              </thead>

              <tbody>

                {dadosFiltrados.length === 0 ? (

                  <tr>

                    <td
                      colSpan={6}
                      className="text-center"
                    >
                      Nenhum resultado encontrado
                    </td>

                  </tr>

                ) : (

                  dadosFiltrados.map((item, index) => (

                    <tr key={index}>

                      <td className="bold">
                        {item.aluno}
                      </td>

                      <td>

                        <div className="course-text">
                          {item.curso}
                        </div>

                        <div className="activity-text">
                          {item.atividade}
                        </div>

                      </td>

                      <td className="text-center">

                        <span
                          className={`status-dot ${
                            item.envio === 'Enviado'
                              ? item.avaliacao === 'Avaliado'
                                ? 'success'
                                : 'warning'
                              : 'error'
                          }`}
                        />

                      </td>

                      <td>

                        <span
                          className={`tag ${
                            item.envio === 'Enviado'
                              ? 'tag-green'
                              : 'tag-red'
                          }`}
                        >

                          {item.envio}

                        </span>

                      </td>

                      <td>
                        {item.avaliacao}
                      </td>

                      <td className="bold-note">
                        {item.nota ?? '-'}
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        )}

      </main>

    </div>

  );

}