// CourseSelector.tsx
import { useState } from 'react';
import '../styles/CourseSelector.css';

export default function CourseSelector({ cursos, selectedCourses, setSelectedCourses }) {
  const [open, setOpen] = useState(false);

  const toggleCourse = (courseId: string) => {
    if (selectedCourses.includes(courseId)) {
      setSelectedCourses(selectedCourses.filter(id => id !== courseId));
    } else {
      setSelectedCourses([...selectedCourses, courseId]);
    }
  };

  return (
    <div className="course-selector">

      {/* 🔽 DROPDOWN */}
      <div className="dropdown">
        <button onClick={() => setOpen(!open)} className="dropdown-btn">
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