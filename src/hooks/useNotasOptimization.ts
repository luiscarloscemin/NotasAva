import { useMemo, useCallback, useRef, useEffect } from 'react';

interface NotasOptimizationOptions {
  debounceMs?: number;
  virtualizeThreshold?: number;
}

export function useNotasOptimization(
  notas: any[],
  selectedCourses: string[],
  cursos: any[],
  searchTerm: string,
  sortBy: 'nome' | 'media',
  minGrade: number,
  options: NotasOptimizationOptions = {}
) {
  const { debounceMs = 300, virtualizeThreshold = 100 } = options;
  
  // Mapa de cursos (cacheable)
  const cursosMap = useMemo(() => {
    const map: Record<string, string> = {};
    (cursos || []).forEach((c: any) => {
      if (c?.id) map[c.id] = c.fullname;
    });
    return map;
  }, [cursos]);

  // Normalização de notas (caheable)
  const notasNormalizadas = useMemo(() => {
    if (!Array.isArray(notas) || notas.length === 0) return [];

    return notas.map((residente: any) => {
      const notasMap: Record<string, any> = {};
      
      (cursos || []).forEach((c: any) => {
        const dado = residente?.[c?.fullname];
        if (dado) {
          notasMap[c.id] = dado;
        }
      });

      return { ...residente, notasMap };
    });
  }, [notas, cursos]);

  // Função de cor de nota
  const getGradeColor = useCallback((media: number) => {
    if (media >= 8) return 'excellent';
    if (media >= 7) return 'good';
    if (media >= 6) return 'average';
    if (media >= 5) return 'fair';
    return 'poor';
  }, []);

  // Debounce para search
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debouncedSearchTerm = useRef(searchTerm);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      debouncedSearchTerm.current = searchTerm;
    }, debounceMs);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, debounceMs]);

  // Processamento otimizado
  const processedNotas = useMemo(() => {
    const search = (debouncedSearchTerm.current || '').toLowerCase();

    let result = notasNormalizadas
      .filter((r: any) => {
        if (!r?.nome) return false;
        if (search && !r.nome.toLowerCase().includes(search)) return false;
        return true;
      })
      .map((r: any) => {
        let soma = 0;
        let count = 0;

        // Usar selectedCourses diretamente sem iterar array vazio
        if (selectedCourses && selectedCourses.length > 0) {
          for (let i = 0; i < selectedCourses.length; i++) {
            const courseId = selectedCourses[i];
            const media = Number(r?.notasMap?.[courseId]?.media || 0);
            if (media > 0) {
              soma += media;
              count++;
            }
          }
        }

        return {
          ...r,
          mediaGeralSelecionada: count > 0 ? soma / count : 0,
        };
      });

    // Filtro de nota mínima
    if (minGrade > 0) {
      result = result.filter((r) => r.mediaGeralSelecionada >= minGrade);
    }

    // Ordenação otimizada
    if (sortBy === 'nome') {
      result.sort((a, b) => a.nome.localeCompare(b.nome));
    } else {
      result.sort((a, b) => b.mediaGeralSelecionada - a.mediaGeralSelecionada);
    }

    return result;
  }, [notasNormalizadas, selectedCourses, sortBy, minGrade]);

  // Determinar se deve usar virtualização
  const shouldVirtualize = processedNotas.length > virtualizeThreshold;

  return {
    processedNotas,
    cursosMap,
    getGradeColor,
    shouldVirtualize,
    totalRecords: notas.length,
    filteredRecords: processedNotas.length,
  };
}
