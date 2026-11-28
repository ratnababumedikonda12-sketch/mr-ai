import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
console.log("Gemini key configured:", Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "YOUR_API_KEY_HERE"));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    "https://rajumedikonda.github.io",
    "http://localhost:8080",
    "http://127.0.0.1:8080"
  ]
}));

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MR AI Backend is running!"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
      return res.status(503).json({
        success: false,
        error: "Gemini API key is not configured."
      });
    }

    const question = String(req.body.message || "").trim();

    if (!question || question.length > 4000) {
      return res.status(400).json({
        success: false,
        error: "Please enter a question under 4000 characters."
      });
    }

    const history = Array.isArray(req.body.history)
      ? req.body.history.slice(-10)
      : [];

    const safeHistory = history
      .filter(item =>
        ["user", "model"].includes(item.role) &&
        typeof item.text === "string"
      )
      .map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 3000) }]
      }));

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        ...safeHistory,
        {
          role: "user",
          parts: [{ text: question }]
        }
      ],
      config: {
        systemInstruction:
          "You are MR AI, the friendly AI assistant of Ratnababu World. Answer accurately, helpfully and respectfully. Reply in the language used by the user. Support Telugu, English, Hindi, Tamil, Kannada, Malayalam, Marathi and Bengali. If the user writes Telugu using English letters, understand and reply naturally in Telugu. Do not invent facts."
      }
    });

    res.json({
      success: true,
      answer: response.text || "క్షమించండి, సమాధానం అందలేదు."
    });

  } catch (error) {
    console.error("MR AI Error:", error.message);

    res.status(500).json({
      success: false,
      error: "MR AI is temporarily unavailable. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MR AI Backend running on port ${PORT}`);
});
