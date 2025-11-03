import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Database from "better-sqlite3";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Database connection
const db = new Database("data.db");
db.prepare(
  "CREATE TABLE IF NOT EXISTS lessons (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT)"
).run();

// ✅ Add lesson
app.post("/api/lessons", (req, res) => {
  const { title, content } = req.body;
  db.prepare("INSERT INTO lessons (title, content) VALUES (?, ?)").run(title, content);
  res.status(201).json({ message: "Lesson added successfully!" });
});

// ✅ Get lessons
app.get("/api/lessons", (req, res) => {
  const lessons = db.prepare("SELECT * FROM lessons").all();
  res.json(lessons);
});

// ✅ AI client (optional)
const openaiApiKey = process.env.OPENAI_API_KEY;
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

// ✅ Ask AI about a lesson
app.post("/api/ask", async (req, res) => {
  try {
    const { lesson, question } = req.body || {};
    if (!lesson || !lesson.content || !question) {
      return res.status(400).json({ error: "Missing lesson.content or question" });
    }

    // Fallback answer if no API key configured
    if (!openai) {
      const fallback = `Based on the lesson, here is a concise answer: ${question} → The key point is: ${lesson.content.slice(0, 120)}...`;
      return res.json({ reply: fallback });
    }

    const prompt = `You are a helpful tutor. Given the following lesson content, answer the user's question clearly and briefly.\n\nLesson:\n${lesson.content}\n\nQuestion: ${question}`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a concise and helpful tutor." },
          { role: "user", content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 250,
      });

      const reply = completion.choices?.[0]?.message?.content?.trim() || "Sorry, I couldn't generate a response.";
      return res.json({ reply });
    } catch (aiErr) {
      console.warn("OpenAI ask failed, using fallback.", aiErr?.message || aiErr);
      const fallback = `Based on the lesson, here is a concise answer: ${question} → The key point is: ${lesson.content.slice(0, 120)}...`;
      return res.json({ reply: fallback });
    }
  } catch (error) {
    console.error("/api/ask error:", error);
    res.status(500).json({ error: "Failed to get AI response" });
  }
});

// ✅ Generate a quiz for a lesson
app.post("/api/quiz", async (req, res) => {
  try {
    const { lesson } = req.body || {};
    if (!lesson || !lesson.content) {
      return res.status(400).json({ error: "Missing lesson.content" });
    }

    // Simple local fallback quiz if no API key
    if (!openai) {
      const base = lesson.content
        .split(/\.|\n|\r/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5);
      const questions = base.length
        ? base.map((s, i) => `${i + 1}. What is the main idea of: "${s.slice(0, 80)}"?`)
        : [
            "1. Summarize the lesson in one sentence.",
            "2. Name two key concepts from the lesson.",
            "3. Provide one example that illustrates a concept in the lesson.",
            "4. What common mistake should be avoided?",
            "5. Create a mnemonic for remembering the core idea.",
          ];
      return res.json({ quiz: questions.join("\n") });
    }

    const prompt = `Create a short 5-question quiz (numbered list) based strictly on the following lesson content. Keep questions short and clear.\n\nLesson:\n${lesson.content}`;

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a quiz generator. Output only the quiz as a numbered list." },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 300,
      });

      const quiz = completion.choices?.[0]?.message?.content?.trim() || "1. Unable to generate quiz right now.";
      return res.json({ quiz });
    } catch (aiErr) {
      console.warn("OpenAI quiz failed, using fallback.", aiErr?.message || aiErr);
      const base = lesson.content
        .split(/\.|\n|\r/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 5);
      const questions = base.length
        ? base.map((s, i) => `${i + 1}. What is the main idea of: "${s.slice(0, 80)}"?`)
        : [
            "1. Summarize the lesson in one sentence.",
            "2. Name two key concepts from the lesson.",
            "3. Provide one example that illustrates a concept in the lesson.",
            "4. What common mistake should be avoided?",
            "5. Create a mnemonic for remembering the core idea.",
          ];
      return res.json({ quiz: questions.join("\n") });
    }
  } catch (error) {
    console.error("/api/quiz error:", error);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

// ✅ Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend working successfully!" });
});

// ✅ Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
