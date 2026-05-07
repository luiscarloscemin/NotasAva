import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const MOODLE_URL = 'https://labinovaaps.avafiocruz.com.br';

type CacheType = {
  programas: Record<number, any[]>;
  anos: Record<number, any[]>;
  cursos: Record<number, any[]>;
};

export const useMoodleAPI = (token: string | null) => {
  const [programas, setProgramas] = useState<any[]>([]);
  const [anos, setAnos] = useState<any[]>([]);
  const [cursos, setCursos] = useState<any[]>([]);
  const [notas, setNotas] = useState<any[]>([]);
  const [envios, setEnvios] = useState<any[]>([]); // 🔥 NOVO
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  const [loadingProgramas, setLoadingProgramas] = useState(false);
  const [loadingAnos, setLoadingAnos] = useState(false);
  const [loadingCursos, setLoadingCursos] = useState(false);
  const [loadingNotas, setLoadingNotas] = useState(false);
  const [loadingEnvios, setLoadingEnvios] = useState(false); // 🔥 NOVO

  const cache = useRef<CacheType>({
    programas: {},
    anos: {},
    cursos: {}
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // =========================
  // PROGRAMAS
  // =========================
  const buscarProgramas = useCallback(async (parentId: number) => {
    if (!token) return;

    if (cache.current.programas[parentId]) {
      setProgramas(cache.current.programas[parentId]);
      return;
    }

    setLoadingProgramas(true);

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

      const data = Array.isArray(res.data)
        ? res.data.filter((s: any) => [24, 25, 49].includes(s.id))
        : [];

      cache.current.programas[parentId] = data;

      setProgramas(data);
      setAnos([]);
      setCursos([]);
      setNotas([]);
      setEnvios([]); // 🔥 LIMPA TAMBÉM
      setSelectedCourses([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProgramas(false);
    }
  }, [token]);

  // =========================
  // ANOS
  // =========================
  const buscarAnos = useCallback(async (parentId: number) => {
    if (!token) return;

    if (cache.current.anos[parentId]) {
      setAnos(cache.current.anos[parentId]);
      return;
    }

    setLoadingAnos(true);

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

      const data = Array.isArray(res.data) ? res.data : [];

      cache.current.anos[parentId] = data;

      setAnos(data);
      setCursos([]);
      setNotas([]);
      setEnvios([]); // 🔥
      setSelectedCourses([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAnos(false);
    }
  }, [token]);

  // =========================
  // CURSOS
  // =========================
  const buscarCursos = useCallback((categoryId: number) => {
    if (!token) return;

    if (cache.current.cursos[categoryId]) {
      setCursos(cache.current.cursos[categoryId]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      setLoadingCursos(true);

      try {
        const res = await axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
          params: {
            wstoken: token,
            wsfunction: 'core_course_get_courses_by_field',
            field: 'category',
            value: categoryId,
            moodlewsrestformat: 'json',
          },
        });

        const data = res.data?.courses || [];

        cache.current.cursos[categoryId] = data;

        setCursos(data);
        setNotas([]);
        setEnvios([]); // 🔥
        setSelectedCourses([]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingCursos(false);
      }
    }, 300);
  }, [token]);

  // =========================
  // NOTAS
  // =========================
  useEffect(() => {
    if (!token || selectedCourses.length === 0) {
      setNotas([]);
      return;
    }

    const fetchNotas = async () => {
      setLoadingNotas(true);

      try {
        const API_TOKEN = '9f099fa03aaeff7100b4e0ffcc0891d2';

        const responses = await Promise.all(
          selectedCourses.map((courseId) =>
            axios.get(`${MOODLE_URL}/custom_scripts/get_notas.php`, {
              params: { token: API_TOKEN, courseid: courseId },
            })
          )
        );

        const mapa: Record<string, any> = {};

        responses.forEach((res, index) => {
          const courseId = selectedCourses[index];

          const cursoNome =
            cursos.find((c) => String(c.id) === String(courseId))?.fullname ||
            `Curso ${courseId}`;

          (res.data || []).forEach((user: any) => {
            if (!mapa[user.id]) {
              mapa[user.id] = {
                id: user.id,
                nome: user.nome,
                status: user.status,
              };
            }

            mapa[user.id][cursoNome] = {
              media: user.nota ?? '–',
            };
          });
        });

        setNotas(Object.values(mapa));
      } catch (e) {
        console.error(e);
        setNotas([]);
      } finally {
        setLoadingNotas(false);
      }
    };

    fetchNotas();
  }, [selectedCourses, cursos, token]);

  // =========================
  // 🔥 ENVIO (NOVO)
  // =========================
  useEffect(() => {
    if (!token || selectedCourses.length === 0) {
      setEnvios([]);
      return;
    }

    const fetchEnvios = async () => {
      setLoadingEnvios(true);

      try {
        const API_TOKEN = '9f099fa03aaeff7100b4e0ffcc0891d2';

        const res = await axios.get(
          `${MOODLE_URL}/custom_scripts/envios.php`,
          {
            params: {
              token: API_TOKEN,
              courses: selectedCourses.join(',')
            }
          }
        );

        setEnvios(res.data || []);

      } catch (error) {
        console.error('Erro ao buscar envios:', error);
        setEnvios([]);
      } finally {
        setLoadingEnvios(false);
      }
    };

    fetchEnvios();
  }, [selectedCourses]);

  const toggleCurso = (id: string) => {
    setSelectedCourses((prev) =>
      prev.includes(id)
        ? prev.filter((c) => c !== id)
        : [...prev, id]
    );
  };

  return {
    programas,
    anos,
    cursos,
    notas,
    envios, // 🔥
    selectedCourses,
    loadingProgramas,
    loadingAnos,
    loadingCursos,
    loadingNotas,
    loadingEnvios, // 🔥
    buscarProgramas,
    buscarAnos,
    buscarCursos,
    toggleCurso,
  };
};