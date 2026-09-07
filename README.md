<div align="center">

# 🎯 NexInterview

### AI-Powered Live Technical Interview Platform

Interviewer and candidate connect over live video, pair-code together in a real VSCode-powered editor, run the code, and get an AI-generated review — all in one room, in real time.

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=for-the-badge&logo=socket.io)](https://socket.io/)
[![Monaco Editor](https://img.shields.io/badge/Monaco-Editor-007ACC?style=for-the-badge&logo=visualstudiocode)](https://microsoft.github.io/monaco-editor/)
[![Stream](https://img.shields.io/badge/Stream-Video%20%26%20Chat-005FFF?style=for-the-badge&logo=stream)](https://getstream.io/)
[![AI](https://img.shields.io/badge/AI--Powered-Code%20Review-8B5CF6?style=for-the-badge)](#-ai-code-review)

</div>

---

## 📌 About

Most "coding interview clones" stop at a shared text box. **NexInterview goes further**: it's a real-time system where video, chat, live collaborative code, code execution, and an AI reviewer all stay in sync across two participants in the same session — the kind of multi-service coordination problem that shows up in production real-time products, not just CRUD apps.

---

## ✨ What It Does

- 🎥 **Live 1-on-1 video calls**, browser-native, low latency
- 💬 **Real-time in-session chat**
- 💻 **Collaborative code editor** — the actual Monaco engine that powers VSCode, synced live between both participants
- ▶️ **Run code in-browser** and see real output instantly
- 🧪 **Automatic test-case validation** against expected outputs
- 🤖 **AI code review on demand** — correctness, bugs, time/space complexity, a better approach, missed edge cases, and a score out of 10
- 🌐 **Multi-language support** (JavaScript, Python, more)
- 📋 **Curated DSA problem bank** with per-language starter code

---

## 🛠️ How It's Built — Engineering Breakdown

Rather than a flat dependency list, here's *what problem each piece of the stack solves*:

| Challenge | Solved With | Why It Matters |
|---|---|---|
| Two people need to see & hear each other live | **Stream Video SDK** | Production-grade WebRTC infrastructure instead of hand-rolling signaling servers |
| Both need to edit the *same* code in real time | **Monaco Editor + Socket.IO** | Monaco = the real VSCode editing engine; Socket.IO broadcasts every keystroke as an event, not a poll |
| Candidate's code needs to actually run | **Piston API** | Sandboxed multi-language code execution without managing containers myself |
| Feedback needs to be instant and structured, not a vague chatbot reply | **LLM API + custom prompt/response schema** | Forces the model to return a fixed shape: score, bugs, complexity, better approach — directly renderable in the UI |
| Chat needs to work without extra socket plumbing | **Stream Chat SDK** | Reuses the same auth/token layer as video, avoiding a second real-time system |
| UI needs to feel responsive under constant state changes | **React 18 + Framer Motion + resizable panels** | Split-pane layout that survives frequent re-renders from live code sync |

**Stack summary:**

`Frontend` → React 18 · Monaco Editor · Stream Video/Chat SDKs · React Router · Framer Motion
`Backend` → Node.js · Express · Socket.IO · Stream Node SDK · Piston API · LLM integration

---

## 🏗️ Real-Time Architecture

```mermaid
sequenceDiagram
    participant Interviewer
    participant Backend as Express + Socket.IO
    participant Stream as Stream Video/Chat
    participant Candidate
    participant AI as LLM API

    Interviewer->>Backend: Create interview room
    Backend->>Stream: Generate call + chat tokens
    Candidate->>Backend: Join with call ID
    Stream-->>Interviewer: Live video/audio
    Stream-->>Candidate: Live video/audio
    Interviewer->>Backend: Code change (Socket.IO)
    Backend-->>Candidate: Broadcast code update
    Candidate->>Backend: Request AI review
    Backend->>AI: Send code + problem context
    AI-->>Backend: Structured feedback (score, bugs, complexity)
    Backend-->>Candidate: Render review panel
```

---

## 🤖 AI Code Review

Every review returns a consistent, structured object — not free-text:

| Field | Description |
|---|---|
| Score | Out of 10 |
| Correctness | Does it solve the problem? |
| Bugs | Identified issues |
| Time Complexity | Big-O |
| Space Complexity | Big-O |
| Better Approach | Suggested optimization |
| Edge Cases | What was missed |

---

## 📁 Project Structure

```
NexInterview/
├── frontend/
│   ├── src/
│   │   ├── pages/ProblemIdPage.jsx      # Main interview room
│   │   ├── components/
│   │   │   ├── CodeEditor/               # Monaco wrapper
│   │   │   ├── ProblemDescription/
│   │   │   ├── OutputPanel/               # Execution results
│   │   │   └── CodeAnalyse/                # AI review panel
│   │   ├── lib/piston.js                 # Code execution client
│   │   ├── lib/openrouter.js             # LLM client
│   │   └── data/problems.js              # Problem bank
│   └── package.json
├── backend/
│   ├── controllers/aiController.js       # AI review prompt/logic
│   ├── routes/                           # REST endpoints
│   ├── index.js
│   └── package.json
└── package.json                          # Root workspace orchestration
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js v18+, npm v9+, a [Stream](https://getstream.io/) account (video + chat API keys)

```bash
git clone https://github.com/Harsh-Kumar-Pandit/NexInterview.git
cd NexInterview
npm install --prefix backend
npm install --prefix frontend
```

**`backend/.env`**
```env
PORT=5000
CLIENT_URL=http://localhost:5173
STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret
```

**`frontend/.env`**
```env
VITE_BACKEND_URL=http://localhost:5000
VITE_STREAM_API_KEY=your_stream_api_key
```

**Run in development:**
```bash
npm run start --prefix backend   # :5000
npm run dev --prefix frontend    # :5173
```

**Production:** `npm run build` (root) compiles the frontend; Express then serves it as static files via `npm start`.

---

## 🗺️ Roadmap

- [ ] Interview recording & playback
- [ ] Difficulty-tiered question bank
- [ ] Whiteboard mode
- [ ] Interview timer
- [ ] Interviewer dashboard with session history
- [ ] Docker + CI/CD deployment

---

## 👨‍💻 Author

**Harsh Kumar Pandit** — B.Tech CSE, GGITS Jabalpur (RGPV)
[GitHub](https://github.com/Harsh-Kumar-Pandit)

## 📄 License

ISC License
