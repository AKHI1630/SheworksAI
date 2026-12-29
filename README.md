# SheWorks AI

**మొదలుపెట్టండి • నడపండి • ఎదగండి (Start • Run • Grow)**

A Telugu-first AI business assistant frontend built for rural women entrepreneurs across Andhra Pradesh. Phase 1 delivers a warm, welcoming, responsive React prototype with custom editorial illustrations, traditional muggu accents, interactive navigation, and a structured daily-summary workflow.

---

## Problem Statement

Many women running small home-based businesses (such as homemade pickles, tailoring, and traditional snacks) rely on scattered paper notes or memory to track their daily business activity. Existing accounting software often feels intimidating, overly technical, and English-first — forcing users to log every small customer transaction one by one instead of capturing a simple end-of-day picture.

**SheWorks AI** addresses this by offering a calm, approachable, Telugu-first companion that guides women through three clear stages: starting a small business, running daily summaries effortlessly, and growing steadily with practical insights.

---

## Features (START • RUN • GROW)

- **Landing Page (`/`)**: Warm cream, ivory, peach, and muted sage hero featuring SheWorks AI branding, traditional Andhra muggu/kolam corner motifs, custom transparent illustrations of Indian women entrepreneurs, subtle voice waveform animations, pillar cards, how-it-works steps, benefits, and footer.
- **Dashboard (`/dashboard`)**: Welcome overview synced with the daily summary state, displaying **Total Sales**, **Money Received** (clearly distinct from sales), **Total Expenses**, **Estimated Profit** (`Total Sales − Total Expenses`), a chronological **Daily Sales Trend** chart, and **Recent Daily Summaries**.
- **START — Start a Business (`/start`)**: Illustrated starter category cards for **Homemade Pickles**, **Tailoring & Alterations**, and **Traditional Snacks**, with estimated starting budgets, daily time commitments, and a Phase 2 placeholder form for budget- and skill-based recommendations.
- **RUN — Manage Daily Business (`/run`)**: One-record-per-day **Daily Summary** workflow containing **Date** (defaults to today's local date), **Total Sales for Day**, **Money Received**, **Total Expenses for Day**, and **Optional Notes**. Supports adding multiple days, editing existing records (preserving their date), viewing chronological history, and strict duplicate-date validation on both add and edit.
- **GROW — Grow Business (`/grow`)**: Sample business insights, milestone progress bars, and a placeholder panel structured for future trend-based AI guidance (such as detecting consecutive-day sales declines).
- **Business Reports (`/reports`)**: December weekly revenue vs expense bar chart, product category split matching December's exact total (`₹47,200`), monthly summary archive cards (`Sales − Expenses = Estimated Profit`), and a PDF export placeholder.
- **Settings (`/settings`)**: Basic local-preview profile form and interactive language preference selector for **తెలుగు (Telugu)**, **English**, and **Tenglish (Telugu + English)**.

---

## Technology Stack

- **React 18** + **Vite 6** (JavaScript)
- **Tailwind CSS 3** (custom warm cream, peach, sage, ochre, and slate-blue design tokens)
- **React Router v6** (client-side navigation across all 7 routes)
- **Lucide React** (clean icons)
- **Recharts** (responsive daily sales trend and monthly comparison charts)
- **Google Fonts**: `DM Sans`, `Plus Jakarta Sans`, `Noto Sans Telugu`

---

## Installation & Local Development

The frontend and backend run **independently**.

### Frontend (React + Vite)

```powershell
# 1. Navigate to the project root
cd sheworksAI

# 2. Install frontend dependencies
npm install

# 3. Start the frontend dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

To create and preview a frontend production build:

```powershell
npm run build
npm run preview
```

### Backend Foundation (Node.js + Express)

Sarvam AI and Gemini are **not connected yet** — this Milestone 3 foundation establishes the secure Express server, CORS policy, payload limits, error handling, and `GET /api/health` endpoint.

```powershell
# 1. Navigate to the backend directory
cd sheworksAI\backend

# 2. Install backend dependencies
npm install

# 3. Create your local environment file (never commit backend/.env)
copy .env.example .env

# 4. Start the backend server
npm run dev
# (or: npm start)
```

Verify the health endpoint:

```powershell
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "sheworks-ai-backend",
  "environment": "development",
  "timestamp": "...",
  "integrations": {
    "sarvam": "not_connected",
    "gemini": "not_connected"
  }
}
```

### Environment Variables (`backend/.env`)

- `PORT` — Backend port (default `5000`).
- `NODE_ENV` — `development` or `production`.
- `FRONTEND_ORIGIN` — Allowed CORS origin(s) (default `http://localhost:5173`; wildcard `*` is rejected).
- `JSON_LIMIT` — Request body limit (default `1mb`).
- `SARVAM_API_KEY` — Server-only placeholder for future Sarvam integration (never prefix with `VITE_`).
- `GEMINI_API_KEY` — Server-only placeholder for future Gemini integration (never prefix with `VITE_`).

---

## Project Structure

```text
src/
├── assets/                 # Custom transparent PNG illustrations
├── components/             # Navbar, Footer, BrandMark, AudioWave, MugguDecor, PageHeader, StatCard
├── context/
│   └── DailySummaryContext.jsx   # Shared React state + strict duplicate-date validation
├── data/
│   └── mockData.js         # Sample daily summaries, derived monthly report totals, category & copy data
├── pages/                  # Landing, Dashboard, Start, Run, Grow, Reports, Settings
├── utils/
│   └── dailySummary.js     # Pure calculations, chronological sorting, local ISO date helper
├── App.jsx
├── index.css
└── main.jsx
```

---

## Current Phase 1 Limitations

- All data is **sample or local in-memory React state only** — refreshing the browser resets changes to the initial sample dataset.
- No authentication, database persistence, backend API, or cloud storage is connected yet.
- Recommendation, voice-entry, AI advisor, and PDF export controls are UI placeholders only (no fake AI responses are generated).
- December report sales/expenses (`₹47,200` / `₹19,500`) sum Weeks 1–4; `Money Received` on the December summary reflects only the 7 detailed Week 4 daily summaries (`₹12,770`) so no unbacked figures are invented.

---

## Planned Phase 2 Integrations

- **Sarvam AI**: Natural Telugu, English, and Tenglish voice-to-text capture so daily summaries can be spoken instead of typed.
- **Gemini AI**: Practical business intelligence over chronological daily summaries (detecting consecutive-day sales declines, expense spikes, and tailored business starter ideas).
- **Supabase**: User authentication and persistent storage for daily summaries, profiles, and language preferences.
- **PDF Report Export**: Bilingual Telugu + English monthly summaries downloadable for personal and family planning.
