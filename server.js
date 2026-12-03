const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 10000;
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY || "";

let memory = {};

app.get("/", (req, res) => {
  res.send("MR AI Smart Backend running");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const userId = "guest";
    let conversationId = String(req.body.conversationId || "").trim();

    if (!conversationId || conversationId.length > 100) {
      conversationId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    }

    const message = String(req.body.message || "").trim();
    if (!message) {
      return res.json({ reply: "Cheppu bro, em kavali?", conversationId });
    }

    if (!memory[conversationId]) memory[conversationId] = [];
    memory[conversationId].push({ role: "user", content: message });
    if (memory[conversationId].length > 20) memory[conversationId] = memory[conversationId].slice(-20);

    let reply = "";

    if (OPENROUTER_KEY) {
      try {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${OPENROUTER_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "meta-llama/llama-3.1-8b-instruct:free",
            messages: [
              { role: "system", content: "You are MR AI, created by Ratnababu. Reply in Telugu + English mix like a friendly brother. Keep it short and helpful." },
              ...memory[conversationId]
            ]
          })
        });
        const data = await r.json();
        reply = data?.choices?.[0]?.message?.content || "";
      } catch (e) { reply = ""; }
    }

    if (!reply) {
      reply = `Ardham ayindhi bro! "${message}" gurinchi cheppu, nenu help chestha. Nenu MR AI ni, Ratnababu create chesadu.`;
    }

    memory[conversationId].push({ role: "assistant", content: reply });

    res.json({ reply, conversationId });
  } catch (e) {
    res.json({ reply: "Konchem technical issue bro, malli try chey.", conversationId: `conv_${Date.now()}` });
  }
});

app.listen(PORT, () => console.log(`MR AI Smart Backend running on port ${PORT}`));
