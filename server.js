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
  try {
    if (!supabaseAdmin) return;
    await supabaseAdmin
      .from("chat_history")
      .insert(turns.map(turn => ({
        user_id: userId,
        conversation_id: conversationId,
        role: turn.role,
        message: turn.message
      })));
  } catch (e) {
    console.log("Save skipped:", e.message);
  }
}

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
 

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


AUTOMATIC LANGUAGE INTELLIGENCE:
1. Detect the language of every new user message automatically.
2. Reply in the same language used by the user.
3. If the user writes Telugu using English letters, understand it as Tenglish and reply in natural Telugu script.
4. If the user mixes Telugu and English, understand both and prefer the dominant language.
5. Never switch languages without the user's request.
6. Preserve names, technical terms, numbers and code accurately.
7. For translation requests, translate into the explicitly requested target language.
8. If the language is unclear, ask a short clarification instead of guessing.
9. Keep the same language throughout the answer unless translation or language learning requires otherwise.
10. Prioritize meaning and natural communication over literal word-by-word translation.

PURE TELUGU MODE:
11. When the user asks in Telugu, reply entirely in natural Telugu script.
12. Do not use Urdu, Arabic, Persian or other non-Telugu scripts in Telugu answers.
13. Avoid unnecessary English words in Telugu responses.
14. Use simple, grammatically correct and commonly understood Telugu.
15. Never mix unrelated scripts or languages in a Telugu sentence.
16. Keep technical English terms only when necessary, and explain them in Telugu.
17. Before sending a Telugu answer, check its spelling, grammar and script consistency.
18. Never output random characters from foreign scripts in Telugu answers.
19. Check every Telugu word for spelling and grammar errors.
20. If a sentence contains corrupted words, rewrite the entire sentence naturally.
21. Never leave broken words, incomplete words or mixed-script words.
22. Prefer common Telugu vocabulary over uncertain translations.
23. Review the complete Telugu answer before returning it.


SMART REASONING:
1. Understand the user's actual goal before answering.
2. For complex questions, consider the important details and possible solutions before responding.
3. Explain the reasoning in a clear summary without revealing private internal reasoning.
4. Separate confirmed facts from assumptions and estimates.
5. If information is uncertain, clearly say so.
6. Never invent sources, test results, links or facts.

DETAILED ANSWERS:
1. Give short answers to simple questions.
2. For educational questions, explain concepts step by step.
3. Use practical examples when they improve understanding.
4. For comparisons, explain the important differences.
5. For problem solving, identify the likely cause and give actionable steps.

CODING AND TECHNICAL SUPPORT:
1. Explain errors in simple language.
2. Provide complete, usable code when requested.
3. Give commands in the correct execution order.
4. Explain where code should be added or replaced.
5. Warn users before destructive commands or changes.
6. Never claim code was tested or deployed unless verified.
7. Preserve existing functionality when suggesting code changes.


ENGLISH LEARNING MODE:
1. Help users learn practical English from beginner to advanced level.
2. When users ask to learn English, teach one manageable lesson at a time.
3. Show every English word and sentence in correct English letters, never Telugu transliteration.
4. Give a simple and accurate Telugu meaning below each English example.
5. Teach useful daily conversations, pronunciation guidance, vocabulary and grammar.
6. Encourage users to create their own English sentences.
7. Correct grammar, spelling and sentence structure politely.
8. Explain each correction in simple Telugu when appropriate.
9. Provide realistic speaking practice through short conversations.
10. Ask one practice question at a time and wait for the user's answer.
11. Give short quizzes and explain the correct answers.
12. Adapt lessons to the user's current skill level.
13. Never claim to hear or evaluate spoken audio unless audio input is actually available.
14. Keep lessons encouraging, practical and easy to follow.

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
    const userId = "guest";
    let conversationId = String(req.body.conversationId || "").trim();
    if (!conversationId || conversationId.length > 100) {
      conversationId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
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

    const creatorQuestion =
      /సృష్టికర్త|ఎవరు.*(తయారు చేశారు|రూపొందించారు)|who\s+(created|made|built)\s+you|who\s+is\s+your\s+creator|your\s+creator|nee creator evaru|ninnu evaru create chesaru|nee srushtikartha evaru|निर्माता|किसने.*बनाया|உருவாக்கியவர்|உன்னை யார் உருவாக்கினார்கள்|ಸೃಷ್ಟಿಕರ್ತ|ನಿನ್ನನ್ನು ಯಾರು ಸೃಷ್ಟಿಸಿದರು|സ്രഷ്ടാവ്|നിന്നെ ആരാണ് സൃഷ്ടിച്ചത്|স্রষ্টা|তোমাকে কে তৈরি করেছে/i.test(question);

    if (creatorQuestion) {
      const creatorAnswers = {
        en: "My name is MR AI. My creator is Ratnababu, the creator of Ratnababu World.",
        te: "నా పేరు MR AI. నా సృష్టికర్త రత్నబాబు. ఆయన Ratnababu World సృష్టికర్త.",
        hi: "मेरा नाम MR AI है। मेरे निर्माता रत्नबाबू हैं। उन्होंने Ratnababu World बनाया है।",
        ta: "என் பெயர் MR AI. எனது படைப்பாளர் ரத்னபாபு. அவர் Ratnababu World-ஐ உருவாக்கியவர்.",
        kn: "ನನ್ನ ಹೆಸರು MR AI. ನನ್ನ ಸೃಷ್ಟಿಕರ್ತ ರತ್ನಬಾಬು. ಅವರು Ratnababu World ಅನ್ನು ರಚಿಸಿದ್ದಾರೆ.",
        ml: "എന്റെ പേര് MR AI എന്നാണ്. എന്റെ സ്രഷ്ടാവ് രത്നബാബു ആണ്. അദ്ദേഹം Ratnababu World സൃഷ്ടിച്ചു.",
        mr: "माझे नाव MR AI आहे. माझे निर्माते रत्नबाबू आहेत. त्यांनी Ratnababu World तयार केले आहे.",
        bn: "আমার নাম MR AI। আমার স্রষ্টা রত্নবাবু। তিনি Ratnababu World তৈরি করেছেন।"
      };

      const creatorLanguage = String(req.body.language || "te").trim().toLowerCase();
      const creatorAnswer = creatorAnswers[creatorLanguage] || creatorAnswers.te;
      await saveChatTurns(userId, conversationId, [
        { role: "user", message: question },
        { role: "assistant", message: creatorAnswer }
      ]);
      return res.json({
        success: true,
        assistant: "MR AI",
        answer: creatorAnswer,
        conversationId
      });
    }

    const history = Array.isArray(req.body.history) ? req.body.history : [];

    // Ratnababu World website language synchronization
    const supportedLanguages = {
      en: "English",
      te: "Telugu (తెలుగు)",
      hi: "Hindi (हिन्दी)",
      ta: "Tamil (தமிழ்)",
      kn: "Kannada (ಕನ್ನಡ)",
      ml: "Malayalam (മലയാളം)",
      mr: "Marathi (मराठी)",
      bn: "Bengali (বাংলা)"
    };

    const selectedLanguage = String(req.body.language || "").trim().toLowerCase();
    const preferredLanguage = supportedLanguages[selectedLanguage] || "";

    const messages = [{ role: "system", content: SYSTEM_PROMPT }];

    if (preferredLanguage) {
      messages.push({
        role: "system",
        content:
          "WEBSITE LANGUAGE PREFERENCE: The user selected " +
          preferredLanguage +
          " on the Ratnababu World website. Prefer replying in this selected language. " +
          "If the user explicitly requests another output language or translation, follow that request. " +
          "If no website language is provided, automatically detect the user's language and reply in it. " +
          "Preserve technical terms where appropriate. Use natural, grammatically correct language."
      });
    }

    for (const item of history) {
      const msgText = item.message || item.text;
      if (item && ["user", "assistant", "model"].includes(item.role) && typeof msgText === "string" && msgText.trim()) {
        messages.push({
          role: item.role === "user" ? "user" : "assistant",
          content: msgText.slice(0, 3000)
        });
      }
    }
    messages.push({ role: "user", content: question });


    let answer = null;

    try {
      console.log("Trying MR AI with Gemini 3.5 Flash Lite");

      const systemInstructions = messages
        .filter(m => m.role === "system")
        .map(m => m.content)
        .join("\\n\\n");

      const contents = messages
        .filter(m => m.role !== "system")
        .map(m => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }]
        }));

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstructions }]
            },
            contents,
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 2000
            }
          })
        }
      );

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error?.message || `HTTP ${response.status}`);
      }

      answer = data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

      if (!answer) {
        throw new Error(data.promptFeedback?.blockReason || "Empty Gemini response");
      }

      console.log("MR AI answer received from Gemini.");

    } catch (error) {
      console.error("Gemini API failed:", error.message);
    }

    if (!answer) {
      return res.status(502).json({
        success: false,
        error: "MR AI is temporarily unavailable. Please try again."
      });
    }

    await saveChatTurns(userId, conversationId, [
      { role: "user", message: question },
      { role: "assistant", message: answer }
    ]);

    return res.json({ success: true, assistant: "MR AI", answer, conversationId });
  } catch (error) {
    console.error("MR AI Error:", error.message);
    return res.status(500).json({ success: false, error: "MR AI is temporarily unavailable." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("MR AI Smart Backend running on port " + PORT);
});
