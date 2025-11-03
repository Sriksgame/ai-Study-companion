import React from "react";

interface LessonListProps {
  lessons: any[];
  selectedLesson: any;
  setSelectedLesson: (lesson: any) => void;
}

const LessonList: React.FC<LessonListProps> = ({
  lessons,
  selectedLesson,
  setSelectedLesson,
}) => {
  return (
    <section style={{ marginBottom: 30 }}>
      <h2>Lessons</h2>
      {lessons.length === 0 ? (
        <p>No lessons yet.</p>
      ) : (
        lessons.map((lesson, i) => (
          <div
            key={i}
            style={{
              border: "1px solid #ccc",
              padding: 10,
              marginBottom: 5,
              cursor: "pointer",
              background:
                selectedLesson?.title === lesson.title ? "#dfe6e9" : "white",
            }}
            onClick={() => setSelectedLesson(lesson)}
          >
            <strong>{lesson.title}</strong>: {lesson.content}
          </div>
        ))
      )}
    </section>
  );
};

export default LessonList;
