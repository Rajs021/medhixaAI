# MEDHIXA — AI-Powered Personalized Concept Learning Platform

*"Don't just learn. Understand."*

MEDHIXA is a full-stack educational web application built with **React**, **TypeScript**, **Vite**, **Express.js**, and the **Google Gemini API** (`@google/genai`). It helps students understand complex concepts through natural-language topic recognition, multilingual explanations (**English**, **Telugu**, **Hindi**), 10 storytelling genres, interactive scene storyboards and SVG schematics, adaptive *"Explain it differently"* modes, a Faculty Terminology Translator, a contextual Doubt Assistant, Concept Maps, YouTube discovery, saved notes, quizzes, flashcards, and learning analytics.

---

## Requirements

- **Node.js** `18.0.0` or newer (Node `20+` or `22+` recommended)
- **npm** `9+` (or `bun`)
- *(Optional)* A **Google Gemini API Key** for live AI generation (without a key, MEDHIXA runs transparently using its built-in offline study engine)

---

## Installation

```bash
npm install
```

---

## Environment Setup

1. Copy `.env.example` to `.env` or `.env.local`:

   ```bash
   cp .env.example .env
   ```

2. Add your server-side Gemini API key (optional):

   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key"
   PORT=3000
   ```

> **Security Note:** Never expose `GEMINI_API_KEY` in client code or prefix it with `VITE_`. All Gemini API requests run exclusively on the Express backend.

---

## Development Startup

Start the unified Express + Vite middleware server (Express API + Vite HMR sharing the same HTTP port):

```bash
npm run dev
```

Once running, open **`http://localhost:3000`** in your browser.  
*(If port `3000` is occupied, start on another port with `PORT=3001 npm run dev` on macOS/Linux or `$env:PORT=3001; npm run dev` in PowerShell.)*

---

## Type Checking, Production Build & Startup

1. **Type-check the codebase:**
   ```bash
   npm run lint
   ```

2. **Build both frontend (`dist/`) and compiled backend (`dist/server.js`):**
   ```bash
   npm run build
   ```

3. **Run the production server:**
   ```bash
   npm run start
   ```

---

## Troubleshooting

- **`Error: listen EADDRINUSE: address already in use 0.0.0.0:3000`**  
  Another process is already listening on port `3000`. Stop the other process or run with a custom port: `PORT=3001 npm run dev`.
- **Vite WebSocket / Port 24678 conflicts**  
  MEDHIXA attaches Vite HMR directly to the Express HTTP server (`hmr: { server: httpServer }`), so no separate WebSocket server runs on port `24678`.
- **Opening `0.0.0.0` in a browser fails**  
  `0.0.0.0` is the server's listening network interface. Always open `http://localhost:3000` (or the LAN IP printed under `Network:` in the terminal).
- **Running in Offline Demo Mode**  
  If `GEMINI_API_KEY` is missing or invalid, `/api/health` reports `aiConfigured: false` and the UI clearly displays Offline Demo Mode while keeping all learning workflows functional.
