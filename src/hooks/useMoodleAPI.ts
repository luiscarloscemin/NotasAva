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
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  const [loadingProgramas, setLoadingProgramas] = useState(false);
  const [loadingAnos, setLoadingAnos] = useState(false);
  const [loadingCursos, setLoadingCursos] = useState(false);
  const [loadingNotas, setLoadingNotas] = useState(false);

  const cache = useRef<CacheType>({
    programas: {},
    anos: {},
    cursos: {}
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // PROGRAMAS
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
      setSelectedCourses([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProgramas(false);
    }
  }, [token]);

  // ANOS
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
      setSelectedCourses([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAnos(false);
    }
  }, [token]);

  // CURSOS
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
        setSelectedCourses([]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingCursos(false);
      }
    }, 300);
  }, [token]);

  // 🔥 NOTAS CORRIGIDO DEFINITIVO
  useEffect(() => {
    if (!token || selectedCourses.length === 0) {
      setNotas([]);
      return;
    }

    const fetchNotas = async () => {
      setLoadingNotas(true);

      try {
        const responses = await Promise.all(
          selectedCourses.map((courseId) =>
            axios.get(`${MOODLE_URL}/webservice/rest/server.php`, {
              params: {
                wstoken: token,
                wsfunction: 'gradereport_user_get_grade_items',
                courseid: courseId,
                moodlewsrestformat: 'json',
              },
            })
          )
        );

        const mapa: Record<string, any> = {};

        responses.forEach((res, index) => {
          const courseId = selectedCourses[index];

          const cursoNome =
            cursos.find((c) => String(c.id) === String(courseId))?.fullname ||
            `Curso ${courseId}`;

          const users = res.data?.usergrades || [];

          users.forEach((user: any) => {
            const nome = user.userfullname || 'Sem nome';

            if (!mapa[nome]) {
              mapa[nome] = { nome };
            }

          const itens = user.gradeitems || [];

          // 🎯 tenta pegar TOTAL DO CURSO (mais confiável)
          const itemCurso = itens.find((i: any) =>
            i.itemtype === 'course' ||
            String(i.itemname || '').toLowerCase().includes('total')
          );

          let media: number | null = null;

          // ✅ usa nota final se existir
          if (itemCurso && (itemCurso.graderaw !== null || itemCurso.gradeformatted)) {
            let valor = itemCurso.graderaw;

            if (valor === null || valor === undefined) {
              valor = parseFloat(
                String(itemCurso.gradeformatted || '0')
                  .replace(',', '.')
                  .replace(/[^0-9.]/g, '')
              );
            }

            media = Number.isFinite(Number(valor)) ? Number(valor) : null;
          }

          // 🔁 fallback: média das atividades
          if (media === null) {
            const atividades = itens.filter(
              (i: any) =>
                i.itemtype === 'mod' &&
                (i.graderaw !== null || i.gradeformatted !== null)
            );

            if (atividades.length > 0) {
              const soma = atividades.reduce((acc: number, i: any) => {
                let valor = i.graderaw;

                if (valor === null || valor === undefined) {
                  valor = parseFloat(
                    String(i.gradeformatted || '0')
                      .replace(',', '.')
                      .replace(/[^0-9.]/g, '')
                  );
                }

                return acc + (isNaN(valor) ? 0 : Number(valor));
              }, 0);

              media = soma / atividades.length;
            }
          }

          // fallback final
          if (!Number.isFinite(media as number)) {
            media = 0;
          }

            mapa[nome][cursoNome] = {
              media: Number.isFinite(Number(media))
                ? Number(media).toFixed(2)
                : '–',
              postou: media > 0 ? 'Sim' : 'Não',
              avaliado: media > 0 ? 'Sim' : 'Não',
            };
          });
        });

        // 🔥 garante todas as colunas
        Object.values(mapa).forEach((aluno: any) => {
          selectedCourses.forEach((courseId) => {
            const cursoNome =
              cursos.find((c) => String(c.id) === String(courseId))?.fullname ||
              `Curso ${courseId}`;

            if (!aluno[cursoNome]) {
              aluno[cursoNome] = {
                media: '–',
                postou: 'Não',
                avaliado: 'Não',
              };
            }
          });
        });

        setNotas(Object.values(mapa));
      } catch (error) {
        console.error('Erro ao buscar notas:', error);
        setNotas([]);
      } finally {
        setLoadingNotas(false);
      }
    };

    fetchNotas();
  }, [selectedCourses, cursos, token]);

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
    selectedCourses,
    loadingProgramas,
    loadingAnos,
    loadingCursos,
    loadingNotas,
    buscarProgramas,
    buscarAnos,
    buscarCursos,
    toggleCurso,
  };
};