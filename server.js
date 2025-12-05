// server.js — Deepgram STT + Groq AI “thinking” + Murf TTS
// package.json must include: { "type": "module" }

import dotenv from "dotenv";
dotenv.config({ override: true });

import express from "express";
import multer from "multer";
import fetch from "node-fetch";
import path from "path";

const app = express();
const upload = multer();
const PORT = process.env.PORT || 3000;

// sanity check (no secrets shown)
console.log("🔑 DEEPGRAM key set:", !!process.env.DEEPGRAM_API_KEY);
console.log("🔑 GROQ key set:", !!process.env.GROQ_API_KEY);
console.log("🔑 MURF key set:", !!process.env.MURF_API_KEY);

// serve the UI
app.use(express.static("public"));
app.get("/", (_req, res) =>
  res.sendFile(path.join(process.cwd(), "public", "index.html"))
);

// ------------- Helper: small retry wrapper for Deepgram -------------
async function fetchWithRetry(url, options, tries = 2) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, options);
      return r;
    } catch (e) {
      lastErr = e;
      await new Promise((res) => setTimeout(res, 250));
    }
  }
  throw lastErr;
}

// ------------- Helper: Groq “AI brain” -------------
async function groqReply(userText) {
  const payload = (model) => ({
    model,
    temperature: 0.7,
    max_tokens: 256,
    messages: [
      {
        role: "system",
        content:
          "You are a natural, helpful AI voice assistant. Reply conversationally in 1–2 sentences. Avoid repeating the question.",
      },
      { role: "user", content: userText },
    ],
  });

  // Try large model first, fallback to fast one
  for (const m of ["llama-3.1-70b-versatile", "llama-3.1-8b-instant"]) {
    const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload(m)),
    });

    if (resp.ok) {
      const data = await resp.json();
      return (
        data?.choices?.[0]?.message?.content?.trim() ||
        "Okay. How else can I help?"
      );
    } else {
      const errTxt = await resp.text();
      console.warn("Groq model failed:", m, errTxt);
    }
  }

  return "Sorry, I’m having trouble thinking right now.";
}

// Anti-duplicate protection: prevent multiple triggers per second
const lastHit = new Map();
const WINDOW_MS = 1200;

// ------------- 1️⃣ STT + LLM “thinking” -------------
app.post("/listen", upload.single("audio"), async (req, res) => {
  try {
    const ip =
      (req.headers["x-forwarded-for"]?.toString().split(",")[0] ||
        req.socket.remoteAddress ||
        "unknown").trim();
    const now = Date.now();
    const prev = lastHit.get(ip) || 0;
    if (now - prev < WINDOW_MS) {
      return res
        .status(429)
        .json({ error: "Too fast; duplicate speech ignored." });
    }
    lastHit.set(ip, now);

    if (!req.file?.buffer) {
      return res.status(400).json({ error: "No audio received" });
    }

    const mime =
      req.file.mimetype?.includes("webm")
        ? "audio/webm"
        : req.file.mimetype?.includes("ogg")
        ? "audio/ogg;codecs=opus"
        : "audio/webm";

    // Deepgram STT
    const dgUrl =
      "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true&language=en-IN";

    const dgResp = await fetchWithRetry(dgUrl, {
      method: "POST",
      headers: {
        Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
        "Content-Type": mime,
        Accept: "application/json",
        Connection: "keep-alive",
      },
      body: req.file.buffer,
    });

    if (!dgResp.ok) {
      const detail = await dgResp.text();
      console.error("Deepgram error:", detail);
      return res.status(502).json({ error: "STT failed", detail });
    }

    const dgJson = await dgResp.json();
    const userText =
      dgJson?.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() ||
      "";

    if (!userText) {
      return res.json({
        userText: "",
        replyText: "I didn’t catch that. Could you say it again?",
      });
    }

    // Groq AI response
    const replyText = await groqReply(userText);

    return res.json({ userText, replyText });
  } catch (err) {
    console.error("Listen/LLM pipeline error:", err);
    return res.status(500).json({ error: "Listen/LLM failed" });
  }
});

// ------------- 2️⃣ Murf Voice Output -------------
app.get("/speak", async (req, res) => {
  try {
    const text = (req.query.text || "Hello from Murf!").toString();

    const murfResp = await fetch("https://api.murf.ai/v1/speech/stream", {
      method: "POST",
      headers: {
        "api-key": process.env.MURF_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        voice_id: "en-IN-Aarav", // Change to en-IN-Priya if you prefer female
        model: "FALCON",
        multi_native_locale: "en-IN",
        sample_rate: 24000,
        format: "MP3",
      }),
    });

    if (!murfResp.ok) {
      const msg = await murfResp.text();
      console.error("Murf error:", msg);
      return res.status(502).end(msg);
    }

    res.setHeader("Content-Type", "audio/mpeg");
    murfResp.body.pipe(res);
  } catch (err) {
    console.error("Murf TTS error:", err);
    res.status(500).end("TTS failed");
  }
});

// ------------- Start server -------------
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
