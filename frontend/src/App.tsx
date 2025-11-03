import React, { useState } from "react";
import LessonForm from "./components/LessonForm";
import LessonList from "./components/LessonList";
import ChatSection from "./components/ChatSection";

const App: React.FC = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [lessons, setLessons] = useState<any[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);

  const backendURL = "http://localhost:4000";

  const addLesson = () => {
    if (!title || !content) return alert("Please enter both fields!");
    const newLesson = { title, content };
    setLessons([...lessons, newLesson]);
    setTitle("");
    setContent("");
  };

  return (
    <div style={{ fontFamily: "sans-serif", padding: 20 }}>
      <h1>📚 AI Study Companion</h1>

      <LessonForm
        title={title}
        content={content}
        setTitle={setTitle}
        setContent={setContent}
        addLesson={addLesson}
      />

      <LessonList
        lessons={lessons}
        selectedLesson={selectedLesson}
        setSelectedLesson={setSelectedLesson}
      />

      {selectedLesson && (
        <ChatSection selectedLesson={selectedLesson} backendURL={backendURL} />
      )}
    </div>
  );
};

export default App;

