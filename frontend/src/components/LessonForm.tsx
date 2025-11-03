import React from "react";

interface LessonFormProps {
  title: string;
  content: string;
  setTitle: (value: string) => void;
  setContent: (value: string) => void;
  addLesson: () => void;
}

const LessonForm: React.FC<LessonFormProps> = ({
  title,
  content,
  setTitle,
  setContent,
  addLesson,
}) => {
  return (
    <section style={{ marginBottom: 30 }}>
      <h2>Add a Lesson</h2>
      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ marginRight: 10 }}
      />
      <input
        placeholder="Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        style={{ marginRight: 10 }}
      />
      <button onClick={addLesson}>Save Lesson</button>
    </section>
  );
};

export default LessonForm;
