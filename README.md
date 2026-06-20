# Synthesis Workspace
### AI research tool for strategy consultants — discover, synthesize, draft in one environment

---

## Features
- **Sources panel** — upload documents, paste URLs, auto-summarize with AI
- **AI Synthesis** — chat that synthesizes across ALL your sources at once
- **Living citations** — every draft sentence links back to its source, clickable
- **Evidence checker** — AI flags claims not supported by your sources
- **Output templates** — Consulting Memo, Market Entry Brief, Due Diligence, Policy Brief
- **Cross-project memory** — search relevant work from past projects
- **Mock mode** — test everything without any API key (free, forever)
- **Dark mode** — toggle in the sidebar

---

## Run locally (5 minutes)

### Requirements
- Node.js (download from nodejs.org — LTS version)

### Steps
```bash
npm install
npm run dev
```
Open: **http://localhost:5173**

---

## Deploy to Vercel (free public URL)

1. Push this folder to GitHub (create a free account at github.com)
2. Go to **vercel.com** → sign up with GitHub
3. Click **"Add New Project"** → import your GitHub repo
4. Vercel auto-detects Vite → click **Deploy**
5. You get a live URL like `synthesis-workspace.vercel.app` in ~60 seconds

That's it. Free hosting, automatic HTTPS, global CDN.

---

## AI Setup

### Option A — Mock mode (no key, free forever)
1. Open the app → click **"Professional profile"**
2. Click **"Use mock mode (no key needed)"** → Save
3. Everything works with realistic test responses

### Option B — Real AI (Anthropic API)
1. Get a key from console.anthropic.com
2. Paste it in Professional Profile → Save
3. Key format: `sk-ant-...`

### Option C — OpenRouter (free models)
1. Sign up at openrouter.ai
2. Create an API key
3. Paste it in Professional Profile → Save
4. Key format: `sk-or-...`

---

## How to find your first consultants to test with
- LinkedIn: search "independent strategy consultant" + your city/country
- Reddit: r/consulting — post asking for feedback on a research tool
- Twitter/X: search "strategy consultant" and engage with active posters
- Upwork: consultants who post there are reachable and tools-curious
- Your university alumni network — business school alumni are prime users

---

## Project structure
```
src/
  components/
    Sidebar.jsx        — navigation + dark mode toggle
    SourcesPanel.jsx   — document upload + AI summarize
    SynthesisPanel.jsx — AI chat over all sources + past work search
    DraftPanel.jsx     — AI writing + living citations + evidence check
    ProfileModal.jsx   — API key + professional context
    Toast.jsx          — notification system (no more browser alerts)
  lib/
    claude.js          — multi-provider AI (Gemini / OpenRouter / Mock)
    citations.js       — citation parser and evidence scoring
    templates.js       — output template definitions
    mockAI.js          — realistic mock responses for testing
    storage.js         — localStorage persistence
    firebase.js        — Firebase config (for cloud sync, Week 5+)
  App.jsx              — main layout, theme, state
  index.css            — design tokens, dark mode, accessibility
```

---

## Week by week — what was built
- **Week 1** ✅ Core workspace — sources, synthesis, draft
- **Week 2** ✅ Living citations + evidence checker
- **Week 3** ✅ Output templates + cross-project memory + mock mode
- **Week 4** ✅ Toast notifications, dark mode, keyboard accessibility, mobile notice, polish, deploy-ready
- **Week 5** (next) — Firebase cloud sync, user auth, sharing projects
