import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const MOODLE_URL = 'https://labinovaaps.avafiocruz.com.br';

interface UseMoodleAPIReturn {
  programas: any[];
  anos: any[];
  cursos: any[];
  notas: any[];
  selectedCourses: string[];
  loading: boolean;
  buscarProgramas: (parentId: number) => Promise<void>;
  buscarAnos: (parentId: number) => Promise<void>;
  buscarCursos: (categoryId: number) => Promise<void>;
  toggleCurso: (id: string) => void;
}

export const useMoodleAPI = (token: string | null): UseMoodleAPIReturn => {
  const [programas, setProgramas] = useState<any[]>([]);
  const [anos, setAnos] = useState<any[]>([]);
  const [cursos, setCursos] = useState<any[]>([]);
  const [notas, setNotas] = useState<any[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Busca Programas
  const buscarProgramas = useCallback(
    async (parentId: number) => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
          params: {
            wstoken: token,
            wsfunction: 'core_course_get_categories',
            'criteria[0][key]': 'parent',
            'criteria[0][value]': parentId,
            moodlewsrestformat: 'json',
          },
        });
        setProgramas(Array.isArray(res.data) ? res.data.filter((s: any) => [24, 25, 49].includes(s.id)) : []);
        setAnos([]);
        setCursos([]);
        setNotas([]);
        setSelectedCourses([]);
      } catch (error) {
        console.error('Erro ao buscar programas:', error);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  // Busca Anos
  const buscarAnos = useCallback(
    async (parentId: number) => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
          params: {
            wstoken: token,
            wsfunction: 'core_course_get_categories',
            'criteria[0][key]': 'parent',
            'criteria[0][value]': parentId,
            moodlewsrestformat: 'json',
          },
        });
        setAnos(Array.isArray(res.data) ? res.data : []);
        setCursos([]);
        setNotas([]);
        setSelectedCourses([]);
      } catch (error) {
        console.error('Erro ao buscar anos:', error);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  // Busca Cursos
  const buscarCursos = useCallback(
    async (categoryId: number) => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
          params: {
            wstoken: token,
            wsfunction: 'core_course_get_courses',
            moodlewsrestformat: 'json',
          },
        });
        setCursos(Array.isArray(res.data) ? res.data.filter((c: any) => c.categoryid === categoryId) : []);
        setNotas([]);
        setSelectedCourses([]);
      } catch (error) {
        console.error('Erro ao buscar cursos:', error);
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  // Busca Notas (efeito quando cursos selecionados mudam)
  useEffect(() => {
    if (selectedCourses.length > 0 && token) {
      setLoading(true);
      const fetchAllNotas = async () => {
        let mapaResidentes: any = {};
        try {
          for (const id of selectedCourses) {
            const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
              params: {
                wstoken: token,
                wsfunction: 'gradereport_user_get_grade_items',
                courseid: id,
                moodlewsrestformat: 'json',
              },
            });

            const cursoNome = cursos.find((c) => c.id.toString() === id)?.fullname || 'Desconhecido';

            (res.data.usergrades || []).forEach((user: any) => {
              const itens = user.gradeitems.filter((i: any) => i.itemtype === 'manual' || i.itemtype === 'course');
              const validas = itens.filter((i: any) => i.graderaw !== null);
              const soma = validas.reduce((acc: number, i: any) => acc + parseFloat(i.graderaw || 0), 0);

              if (!mapaResidentes[user.userfullname])
                mapaResidentes[user.userfullname] = { nome: user.userfullname };

              mapaResidentes[user.userfullname][cursoNome] = {
                media: validas.length > 0 ? (soma / validas.length).toFixed(2) : '0.00',
                postou: itens.some((i: any) => i.graderaw !== null) ? 'Sim' : 'Não',
                avaliado: itens.every((i: any) => i.graderaw !== null) ? 'Sim' : 'Não',
              };
            });
          }
          setNotas(Object.values(mapaResidentes));
        } catch (error) {
          console.error('Erro ao buscar notas:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchAllNotas();
    } else {
      setNotas([]);
    }
  }, [selectedCourses, cursos, token]);

  const toggleCurso = (id: string) => {
    setSelectedCourses((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  return {
    programas,
    anos,
    cursos,
    notas,
    selectedCourses,
    loading,
    buscarProgramas,
    buscarAnos,
    buscarCursos,
    toggleCurso,
  };
};
