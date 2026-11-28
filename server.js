import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

console.log(
  "OpenRouter key configured:",
  Boolean(process.env.OPENROUTER_API_KEY)
);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    "https://ratnababumedikonda12-sketch.github.io",
    "https://rajumedikonda.github.io",
    "http://localhost:8080",
    "http://127.0.0.1:8080"
  ]
}));

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MR AI Backend is running with OpenRouter!"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        success: false,
        error: "OpenRouter API key is not configured."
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

    const messages = [
      {
        role: "system",
        content:
          "You are MR AI, the friendly AI assistant of Ratnababu World. Answer accurately, helpfully and respectfully. Reply in the language used by the user. Support Telugu, English, Hindi, Tamil, Kannada, Malayalam, Marathi and Bengali. If the user writes Telugu using English letters, understand and reply naturally in Telugu. Do not invent facts."
      }
    ];

    for (const item of history) {
      if (
        ["user", "model", "assistant"].includes(item.role) &&
        typeof item.text === "string"
      ) {
        messages.push({
          role: item.role === "user" ? "user" : "assistant",
          content: item.text.slice(0, 3000)
        });
      }
    }

    messages.push({
      role: "user",
      content: question
    });

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "MR AI - Ratnababu World"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages,
          temperature: 0.7,
          max_tokens: 1000
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter error:", response.status, data);

      return res.status(502).json({
        success: false,
        error: "AI service error. Please try again later."
      });
    }

    const answer =
      data.choices?.[0]?.message?.content;

    if (!answer) {
      return res.status(502).json({
        success: false,
        error: "AI did not return an answer."
      });
    }

    res.json({
      success: true,
      answer: answer
    });

  } catch (error) {
    console.error("MR AI Error:", error.message);

    res.status(500).json({
      success: false,
      error: "MR AI is temporarily unavailable."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MR AI Backend running on port ${PORT}`);
});
