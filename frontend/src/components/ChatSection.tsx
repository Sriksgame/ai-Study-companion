import React, { useState } from "react";
import axios from "axios";

interface ChatSectionProps {
  selectedLesson: any;
  backendURL: string;
}

const ChatSection: React.FC<ChatSectionProps> = ({
  selectedLesson,
  backendURL,
}) => {
  const [aiResponse, setAiResponse] = useState("");
  const [quiz, setQuiz] = useState("");

  const askAI = async (question: string) => {
    if (!selectedLesson) return alert("Select a lesson first!");
    try {
      const res = await axios.post(`${backendURL}/api/ask`, {
        lesson: selectedLesson,
        question,
      });
      setAiResponse(res.data.reply);
    } catch (err) {
      console.error(err);
      alert("Error contacting backend.");
    }
  };

  const generateQuiz = async () => {
    if (!selectedLesson) return alert("Select a lesson first!");
    try {
      const res = await axios.post(`${backendURL}/api/quiz`, {
        lesson: selectedLesson,
      });
      setQuiz(res.data.quiz);
    } catch (err) {
      console.error(err);
      alert("Error generating quiz.");
    }
  };

  return (
    <section>
      <h2>Ask AI / Generate Quiz</h2>

      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Ask a question..."
          onKeyDown={(e) => {
            if (e.key === "Enter")
              askAI((e.target as HTMLInputElement).value);
          }}
          style={{ width: "60%", marginRight: 10 }}
        />
        <button
          onClick={() =>
            askAI(prompt("Enter your question about the lesson:") || "")
          }
        >
          Ask AI
        </button>
      </div>

      {aiResponse && (
        <p>
          <strong>AI:</strong> {aiResponse}
        </p>
      )}

      <button onClick={generateQuiz} style={{ marginTop: 10 }}>
        Generate Quiz
      </button>

      {quiz && (
        <p style={{ marginTop: 10 }}>
          <strong>Quiz:</strong> {quiz}
        </p>
      )}
    </section>
  );
};

export default ChatSection;
