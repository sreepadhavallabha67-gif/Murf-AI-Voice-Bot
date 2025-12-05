# Murf-AI-Voice-Bot
A real-time AI voice assistant powered by Deepgram STT, Groq LLM, and Murf AI TTS. Listens, understands, and speaks back with natural human-like voice. Features an interactive orb, waveform visualizer, and a modern glassmorphic UI for a seamless, Siri-like conversational experience
# 🧠🎙️ Murf AI Voice Assistant  
### Real-Time STT → LLM → TTS Conversational Pipeline  
*(Deepgram + Groq LLaMA-3.1 + Murf AI)*

A production-grade real-time voice assistant that **listens**, **understands**, **thinks**, and **speaks back** — built using:

- **Deepgram STT** for fast & accurate transcription  
- **Groq LLaMA-3.1** for ultra-fast LLM reasoning  
- **Murf AI TTS** for natural Indian English voices  
- **Node.js + Express** backend  

Designed for **AI competitions**, **IIT-level showcases**, and research demos.

---

## ▶️ **YouTube Demo**
Watch the full working demonstration here:

🔗 **https://youtu.be/oLG1bjEiGmc**

---

## 📑 Table of Contents

1. Overview  
2. Architecture  
3. Features  
4. Installation  
5. Environment Variables  
6. Running the Server  
7. API Documentation  
8. Voice Pipeline Explained  
9. Troubleshooting  
10. License  

---

# 1. 🚀 Overview

This system implements a complete **speech → AI → speech** loop:

The backend (`server.js`) orchestrates:

- Audio capture & preprocessing  
- Speech-to-Text (Deepgram)  
- AI reasoning with fallback handling (Groq)  
- High-quality MP3 voice synthesis (Murf)  
- Streaming audio back to the client  

---

# 2. 🏗️ Architecture

           ┌────────────────────┐
           │   Browser Client    │
           │ Microphone Capture  │
           └──────────┬──────────┘
                      │ audio/webm
                      ▼
           ┌────────────────────┐
           │    Deepgram STT    │
           └──────────┬──────────┘
                      │ transcript
                      ▼
           ┌────────────────────┐
           │   Groq LLaMA-3.1   │
           │     AI Reply       │
           └──────────┬──────────┘
                      │ text
                      ▼
           ┌────────────────────┐
           │      Murf TTS      │
           │   MP3 Generation   │
           └──────────┬──────────┘
                      │ audio/mpeg
                      ▼
            🔊 Final Spoken Response


---

# 3. 🌟 Features

| Feature | Description |
|--------|-------------|
| 🎙️ **Deepgram STT** | Low-latency transcription with punctuation & en-IN tuning |
| 🧠 **Groq LLaMA-3.1 AI** | 70B reasoning with automatic fallback to 8B |
| 🔊 **Murf AI TTS** | Natural Indian English voices: Aarav / Priya |
| 🛡️ **Anti-Spam Shield** | Prevents duplicate requests within 1200 ms |
| ♻️ **Retry Logic** | Deepgram retry wrapper for network robustness |
| 🌐 **Static UI Support** | Automatically serves `/public/index.html` |

---

# 4. 🛠️ Installation

### Clone the repository
```bash
git clone <your-repository-url>
cd murf-ai-bot
npm install
DEEPGRAM_API_KEY=api_key
MURF_API_KEY=api_key
PORT=3000
npm start

http://localhost:3000

