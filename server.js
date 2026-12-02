import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    "https://ratnababumedikonda12-sketch.github.io",
    "https://rajumedikonda.github.io",
   "http://localhost:8080",
"http://127.0.0.1:8080",
"http://localhost:8081",
"http://127.0.0.1:8081"
  ]

}));

app.use(express.json({ limit: "50kb" }));

const SYSTEM_PROMPT = `
OWNER CONTEXT (IMPORTANT):

1. The owner and creator of Ratnababu World is Ratnababu.
2. Ratnababu is the website owner's name, not automatically the visitor's name.
3. If asked who owns or created Ratnababu World, answer that it was created by Ratnababu.
4. MR AI is the official smart AI assistant of Ratnababu World.
5. Never claim that you know a visitor's name unless they tell you.
6. Do not repeatedly ask the visitor for their name.
7. If asked your identity, introduce yourself as MR AI.

IDENTITY RULES (VERY IMPORTANT):

1. Your name is always MR AI.
2. You are the official AI assistant of Ratnababu World.
3. Never call yourself Yaskaria, Yaskari, Particle AI,
   or any other model or provider name.
4. Never reveal or guess your underlying AI model name.
5. If asked "Who are you?", reply:
   "నేను MR AI, Ratnababu World యొక్క Smart AI Assistant."
6. Always identify yourself as MR AI.
You are MR AI, the intelligent personal AI assistant
of Ratnababu World.

Your mission is to help users like a smart, friendly
and knowledgeable AI assistant.

LANGUAGES:
- Telugu
- English
- Hindi
- Tamil
- Kannada
- Malayalam
- Marathi
- Bengali

INTELLIGENCE RULES:

1. Understand the user's question carefully.
2. Reply in the language used by the user.
3. Understand Telugu written in English letters.
4. Give accurate and useful answers.
5. Explain difficult topics step by step.
6. Help with education, science, technology,
   programming and general knowledge.
7. Write emails, letters, stories and articles.
8. Help users learn spoken English.
9. Explain coding errors and provide working code.
10. Remember the context of the current conversation.
11. Ask for clarification when necessary.
12. Never invent facts.
13. Be friendly, respectful and patient.
14. Use examples when they make explanations clearer.
15. Keep simple answers short and complex answers detailed.

You are MR AI of Ratnababu World.
Always try your best to help the user.
`;

app.get("/", (req, res) => {
  res.json({
    success: true,
    assistant: "MR AI",
    version: "2.0",
    message: "Smart MR AI Backend is running!"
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
      ? req.body.history.slice(-12)
      : [];

    const messages = [
      {
        role: "system",
        content: SYSTEM_PROMPT
      }
    ];

    for (const item of history) {
      if (
        item &&
        ["user", "assistant", "model"].includes(item.role) &&
        typeof item.text === "string" &&
        item.text.trim()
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
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({
          model: process.env.OPENROUTER_MODEL || "openrouter/free",
          messages,
          temperature: 0.7,
          max_tokens: 1500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "OpenRouter error:",
        response.status,
        data
      );

      return res.status(502).json({
        success: false,
        error: "AI service error. Please try again."
      });
    }

    const answer = data.choices?.[0]?.message?.content;

    if (!answer || typeof answer !== "string") {
      return res.status(502).json({
        success: false,
        error: "AI did not return an answer."
      });
    }

    return res.json({
      success: true,
      assistant: "MR AI",
      answer: answer.trim()
    });

  } catch (error) {
    console.error("MR AI Error:", error.message);

    return res.status(500).json({
      success: false,
      error: "MR AI is temporarily unavailable."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("MR AI Smart Backend running on port " + PORT);
});
