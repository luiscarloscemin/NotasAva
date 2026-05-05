import { useMemo, useCallback, useState, useEffect } from 'react';

export function useNotasOptimization(
  notas: any[] = [],
  selectedCourses: string[] = [],
  cursos: any[] = [],
  searchTerm: string = '',
  sortBy: 'nome_asc' | 'media_desc' = 'nome_asc',
  minGrade: number = 0,
  statusFilter: 'todos' | 'ativos' | 'suspensos' = 'todos' // 🔥 NOVO
) {
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const normalize = (str: string) =>
    (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const cursosMap = useMemo(() => {
    const map: Record<string, string> = {};
    cursos.forEach((c: any) => {
      if (c?.id) {
        map[String(c.id)] = c.fullname || c.shortname || '';
      }
    });
    return map;
  }, [cursos]);

  const processedNotas = useMemo(() => {
    let result = notas
      .filter((r: any) => {
        if (!r?.nome) return false;

        // 🔍 filtro por nome
        if (
          debouncedSearch &&
          !normalize(r.nome).includes(normalize(debouncedSearch))
        ) {
          return false;
        }

        // 🔥 FILTRO POR STATUS (NOVO)
        const status = Number(r.status);
        if (statusFilter === 'ativos' && r.status !== 0) return false;
        if (statusFilter === 'suspensos' && r.status !== 1) return false;

        return true;
      })
      .map((r: any) => {
        let soma = 0;
        let count = 0;

        selectedCourses.forEach((courseId) => {
          const courseName = cursosMap[courseId];
          const media = r?.[courseName]?.media;

          const valor = parseFloat(media);

          if (!isNaN(valor)) {
            soma += valor;
            count++;
          }
        });

        return {
          ...r,
          mediaGeralSelecionada: count > 0 ? soma / count : null,
        };
      });

    // 🔥 filtro por nota mínima
    if (minGrade > 0) {
      result = result.filter(
        (r) =>
          r.mediaGeralSelecionada !== null &&
          r.mediaGeralSelecionada >= minGrade
      );
    }

    // 🔥 ordenação
    result = [...result].sort((a, b) => {
      const nomeA = normalize(a.nome);
      const nomeB = normalize(b.nome);

      const mediaA = a.mediaGeralSelecionada ?? -999;
      const mediaB = b.mediaGeralSelecionada ?? -999;

      if (sortBy === 'media_desc') {
        const diff = mediaB - mediaA;
        return diff !== 0 ? diff : nomeA.localeCompare(nomeB);
      }

      return nomeA.localeCompare(nomeB);
    });

    return result;
  }, [
    notas,
    selectedCourses,
    debouncedSearch,
    sortBy,
    minGrade,
    cursosMap,
    statusFilter // 🔥 IMPORTANTE
  ]);

  const getGradeColor = useCallback((media: number) => {
    if (media >= 8) return 'excellent';
    if (media >= 7) return 'good';
    if (media >= 6) return 'average';
    if (media >= 5) return 'fair';
    return 'poor';
  }, []);

  return {
    processedNotas,
    cursosMap,
    getGradeColor,
    totalRecords: notas.length,
    filteredRecords: processedNotas.length,
  };
}