import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FilterPanel from './FilterPanel';
//import NotasTable from './NotasTable';
import CourseSelector from './CourseSelector';
import NotasTableResponsive from './NotasTableResponsive';
import '../styles/NotasPanel.css';
import '../styles/App.css';

const MOODLE_URL = 'https://labinovaaps.avafiocruz.com.br';

interface NotasPanelProps {
  token: string | null;
}

const NotasPanel: React.FC<NotasPanelProps> = ({ token }) => {
  const [programas, setProgramas] = useState<any[]>([]);
  const [anos, setAnos] = useState<any[]>([]);
  const [cursos, setCursos] = useState<any[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
 
  const [notas, setNotas] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Estados dos filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [minGrade, setMinGrade] = useState(0);

  useEffect(() => {
    if (token) buscarProgramas(14); // Carrega residência padrão
  }, [token]);

  const buscarProgramas = async (parentId: number) => {
    setLoading(true);
    try {
      const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
        params: { wstoken: token, wsfunction: 'core_course_get_categories', 'criteria[0][key]': 'parent', 'criteria[0][value]': parentId, moodlewsrestformat: 'json' }
      });
      setProgramas(Array.isArray(res.data) ? res.data.filter((s: any) => [24, 25, 49].includes(s.id)) : []);
    } finally { setLoading(false); }
  };

  const buscarAnos = async (programaId: number) => {
    setLoading(true);
    try {
      const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
        params: { wstoken: token, wsfunction: 'core_course_get_categories', 'criteria[0][key]': 'parent', 'criteria[0][value]': programaId, moodlewsrestformat: 'json' }
      });
      setAnos(res.data);
    } finally { setLoading(false); }
  };

  const buscarCursos = async (anoId: number) => {
    setLoading(true);
    try {
      const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
        params: { wstoken: token, wsfunction: 'core_course_get_courses', moodlewsrestformat: 'json' }
      });
      const data = Array.isArray(res.data) ? res.data.filter((c: any) => c.categoryid === anoId) : [];
      setCursos(data);
      // Seleciona todos os cursos automaticamente
      //setSelectedCourses(data.map((c: any) => c.id.toString()));
    } finally { setLoading(false); }
  };

  // Busca de Notas
  useEffect(() => {
    if (selectedCourses.length > 0 && token) {
      const fetchAllNotas = async () => {
        setLoading(true);
        let mapaResidentes: any = {};
        for (const id of selectedCourses) {
          try {
            const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
              params: { wstoken: token, wsfunction: 'gradereport_user_get_grade_items', courseid: id, moodlewsrestformat: 'json' }
            });
            const cursoNome = cursos.find(c => c.id.toString() === id)?.fullname || 'Desconhecido';
            res.data?.usergrades?.forEach((user: any) => {
              const itens = user.gradeitems.filter((i: any) => i.itemtype === 'manual' || i.itemtype === 'course');
              const validas = itens.filter((i: any) => i.graderaw !== null);
              const soma = validas.reduce((acc: number, i: any) => acc + parseFloat(i.graderaw || 0), 0);
              if (!mapaResidentes[user.userfullname]) mapaResidentes[user.userfullname] = { nome: user.userfullname };
              mapaResidentes[user.userfullname][cursoNome] = {
                media: validas.length > 0 ? (soma / validas.length).toFixed(2) : '0.00',
                avaliado: itens.every((i: any) => i.graderaw !== null) ? 'Sim' : 'Não'
              };
            });
          } catch (e) { console.error(e); }
        }
        setNotas(Object.values(mapaResidentes));
        setLoading(false);
      };
      fetchAllNotas();
    }
  }, [selectedCourses, cursos, token]);

  const toggleCurso = (id: string) => {
    setSelectedCourses(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  return (
    <div className="notas-panel">
      <div className="cascade-selectors">
        <h2>📋 Seleção de Cursos</h2>
        <select onChange={(e) => buscarAnos(parseInt(e.target.value))}>
           <option value="">Selecione o Programa...</option>
           {programas.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        {anos.length > 0 && (
          <select onChange={(e) => buscarCursos(parseInt(e.target.value))}>
             <option value="">Selecione o Ano...</option>
             {anos.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        )}

       {cursos.length > 0 && (
        <CourseSelector
          cursos={cursos}
          selectedCourses={selectedCourses}
          setSelectedCourses={setSelectedCourses}
        />
      )}
      </div>

      {selectedCourses.length > 0 && (
        <div className="content-container">
          <FilterPanel notas={notas} cursos={cursos} onSearchChange={setSearchTerm} onSortChange={setSortOrder} onMinGradeChange={setMinGrade} searchTerm={searchTerm} sortOrder={sortOrder} minGrade={minGrade} />
          <NotasTableResponsive notas={notas} selectedCourses={selectedCourses} cursos={cursos} searchTerm={searchTerm} sortBy={sortBy} minGrade={minGrade} />
        </div>
      )}
    </div>
  );
};

export default NotasPanel;