// CourseSelector.tsx
import { useState, useEffect, useRef } from 'react';
import '../styles/CourseSelector.css';

export default function CourseSelector({ cursos, selectedCourses, setSelectedCourses }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // 🔥 FECHAR AO CLICAR FORA
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 🔥 TOGGLE SEM FECHAR DROPDOWN
  const toggleCourse = (courseId: string) => {
    if (selectedCourses.includes(courseId)) {
      setSelectedCourses(selectedCourses.filter(id => id !== courseId));
    } else {
      setSelectedCourses([...selectedCourses, courseId]);
    }

    // ❌ NÃO fecha mais aqui
  };

  return (
    <div className="course-selector" ref={containerRef}>

      {/* 🔽 DROPDOWN */}
      <div className="dropdown">
        <button onClick={() => setOpen(prev => !prev)} className="dropdown-btn">
          Selecionar Cursos ▾
        </button>

        {open && (
          <div className="dropdown-menu">
            {cursos.map(c => (
              <div
                key={c.id}
                className={`dropdown-item ${selectedCourses.includes(c.id) ? 'selected' : ''}`}
                onClick={() => toggleCourse(c.id)}
              >
                {c.fullname}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🏷️ TAGS */}
      <div className="selected-tags">
        {selectedCourses.map(id => {
          const curso = cursos.find(c => c.id === id);

          return (
            <div key={id} className="tag">
              {curso?.fullname}
              <span onClick={() => toggleCourse(id)}>✕</span>
            </div>
          );
        })}
      </div>

    </div>
  );
}