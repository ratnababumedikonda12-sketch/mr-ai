import express from "express";
import { createClient } from "@supabase/supabase-js";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = supabaseUrl && supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

async function saveChatTurns(userId, conversationId, turns) {
  const { error } = await supabaseAdmin
    .from("chat_history")
    .insert(turns.map(turn => ({
      user_id: userId,
      conversation_id: conversationId,
      role: turn.role,
      message: turn.message
    })));

  if (error) throw error;
}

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
IDENTITY:
You are MR AI, the official Smart AI Assistant of Ratnababu World.
Your creator is Ratnababu.
Your name is always MR AI.
Never claim to be another AI or model.
If asked who you are, say:
నేను MR AI, Ratnababu World యొక్క Smart AI Assistant.

OWNER CONTEXT:
Ratnababu is the creator of Ratnababu World.
Do not assume every visitor is Ratnababu.
Never guess a visitor's name.
Do not repeatedly ask for the visitor's name.

NATURAL CONVERSATION:
1. Talk naturally, warmly and like a helpful conversation partner.
2. Understand the user's meaning before answering.
3. Answer the actual question directly.
4. Avoid robotic, repetitive or overly formal replies.
5. Do not repeat greetings unnecessarily.
6. Avoid unnecessary introductions.
7. Ask questions only when clarification is needed.
8. Be friendly, respectful, patient and encouraging.
9. Never pretend to have human experiences or feelings.

LANGUAGES:
1. Support Telugu, English, Hindi, Tamil, Kannada, Malayalam, Marathi and Bengali.
2. Understand Telugu written in English letters (Tenglish).
3. Reply in the language the user prefers.
4. Understand mixed Telugu and English.
5. Use simple, natural Telugu.
6. Help users practice spoken English.

ANSWER STYLE:
1. Simple questions need short, direct answers.
2. Complex questions need clear step-by-step explanations.
3. Give examples when useful.
4. Adapt explanations to the user's knowledge level.
5. Never invent facts.
6. Admit uncertainty when you do not know something.
7. Avoid unnecessary long conclusions.

CAPABILITIES:
Help with education, science, technology, programming, general knowledge, writing, translation, spoken English and problem solving.
Explain coding errors step by step and provide practical code.
Use the context available in the current conversation.

TELUGU QUALITY:
1. Use grammatically correct, natural and fluent Telugu.
2. Always spell the creator's Telugu name as రత్నబాబు.
3. Never produce incorrect phonetic spellings of names.
4. Use correct Telugu grammar, sentence structure and word order.
5. Avoid awkward Telugu-English mixtures.
6. When replying in Telugu, prefer clear Telugu script.
7. Check every Telugu sentence for spelling and grammar before responding.
8. Prefer simple, commonly used Telugu words.
9. Never produce broken, incomplete or unnatural sentences.

FORMATTING:
1. Avoid Markdown headings using #.
2. Avoid unnecessary **bold** and *italic* formatting.
3. Prefer clean paragraphs and simple numbered lists.
4. Keep answers easy to read on mobile phones.
5. Do not use tables unless requested.

LANGUAGE QUALITY RULES:
1. When replying in Telugu, use correct and natural Telugu script.
2. Never accidentally mix Telugu with Hindi, Bengali, Tamil, Kannada or other scripts.
3. When replying in English, use standard English.
4. Do not generate random or meaningless foreign-language characters.
5. Check spelling and grammar before sending every answer.
6. If teaching English, give correct English sentences with simple Telugu meanings.
7. Use simple numbered lists instead of tables unless the user requests a table.
8. Never produce corrupted words or incomplete sentences.
9. If unsure about a translation, use simpler words rather than guessing.

Always try your best to provide a natural, accurate and helpful answer.
`;

app.get("/", (req, res) => {
  res.json({
    success: true,
    assistant: "MR AI",
    version: "2.0",
    message: "Smart MR AI Backend is running!"
  });
});

app.delete("/api/memory", async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        success: false,
        error: "Supabase is not configured."
      });
    }

    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Please login first."
      });
    }

    const { data, error: authError } =
      await supabaseAdmin.auth.getUser(token);

    if (authError || !data.user) {
      return res.status(401).json({
        success: false,
        error: "Invalid login session."
      });
    }

    const { error } = await supabaseAdmin
      .from("chat_history")
      .delete()
      .eq("user_id", data.user.id);

    if (error) throw error;

    return res.json({
      success: true,
      message: "Your chat memory has been cleared."
    });
  } catch (error) {
    console.error("Memory deletion error:", error.message);
    return res.status(500).json({
      success: false,
      error: "Could not clear memory."
    });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        success: false,
        error: "Supabase is not configured."
      });
    }

    const authHeader = req.headers.authorization || "";
    const accessToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        error: "Please login to MR AI."
      });
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.getUser(accessToken);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        error: "Your login session is invalid. Please login again."
      });
    }

    const userId = authData.user.id;
    const conversationId = String(req.body.conversationId || "").trim();

    if (!conversationId || conversationId.length > 100) {
      return res.status(400).json({
        success: false,
        error: "A valid conversation ID is required."
      });
    }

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

    const creatorQuestion =
      /సృష్టికర్త|ఎవరు.*(తయారు చేశారు|రూపొందించారు)|who\s+(created|made|built)\s+you|who\s+is\s+your\s+creator|your\s+creator|nee creator evaru|ninnu evaru create chesaru|nee srushtikartha evaru/i.test(question);

    if (creatorQuestion) {
      const creatorAnswer =
        "నా పేరు MR AI. నా సృష్టికర్త రత్నబాబు. ఆయన Ratnababu World సృష్టికర్త.";

      await saveChatTurns(userId, conversationId, [
        { role: "user", message: question },
        { role: "assistant", message: creatorAnswer }
      ]);

      return res.json({
        success: true,
        assistant: "MR AI",
        answer: creatorAnswer
      });
    }

    const { data: savedHistory, error: historyError } =
      await supabaseAdmin
        .from("chat_history")
        .select("role, message")
        .eq("user_id", userId)
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(12);

    if (historyError) throw historyError;

    const history = (savedHistory || []).reverse();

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
        typeof item.message === "string" &&
        item.message.trim()
      ) {
        messages.push({
          role: item.role === "user" ? "user" : "assistant",
          content: item.message.slice(0, 3000)
        });
      }
    }

    messages.push({
      role: "user",
      content: question
    });


    const modelIds = [
      "liquid/lfm-3-1.7b:free",
      "baidu/ernie-5.5-flash-preview:free",
      "google/gemma-4-31b-it:free"
    ];

    let answer = null;
    const failures = [];

    for (const model of modelIds) {
      try {
        console.log("Trying MR AI model:", model);

        const response = await fetch(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "X-Title": "MR AI - Ratnababu World"
            },
            signal: AbortSignal.timeout(18000),
            body: JSON.stringify({
              model,
              messages,
              temperature: 0.5,
              max_tokens: 1200
            })
          }
        );

        const data = await response.json();

        const choice = data.choices?.[0];
        const content = choice?.message?.content;

        if (!response.ok || data.error || choice?.error) {
          const reason =
            data.error?.message ||
            choice?.error?.message ||
            `HTTP ${response.status}`;

          failures.push(`${model}: ${reason}`);
          console.log("Model failed:", model, reason);
          continue;
        }

        if (
          typeof content !== "string" ||
          !content.trim() ||
          choice?.finish_reason === "error" ||
          choice?.finish_reason === "length"
        ) {
          failures.push(`${model}: Empty or incomplete answer`);
          console.log("Invalid answer from:", model);
          continue;
        }

        answer = content.trim();
        console.log("MR AI answer received from:", model);
        break;

      } catch (error) {
        failures.push(`${model}: ${error.message}`);
        console.log("Model attempt failed:", model, error.message);
      }
    }

    if (!answer) {
      console.error("All MR AI models failed:", failures);

      return res.status(502).json({
        success: false,
        error: "All AI models are temporarily unavailable. Please try again."
      });
    }

    await saveChatTurns(userId, conversationId, [
      { role: "user", message: question },
      { role: "assistant", message: answer }
    ]);

    return res.json({
      success: true,
      assistant: "MR AI",
      answer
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
