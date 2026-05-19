# GHL Agency Dashboard — Spec Documents

> **Inspired by:** Kevin Builds' agency automation system (YouTube: [UzLCSwVO_4k](https://youtu.be/UzLCSwVO_4k))  
> **Stack:** React + TypeScript + Vite + Tailwind + Hermes API  
> **Status:** 📋 Spec review phase — awaiting your feedback before Codex builds

---

## What's in this folder

| File | What it is |
|------|------------|
| **SPEC.md** | Full technical specification — features, data models, project structure, open questions |
| **ARCHITECTURE.md** | System architecture deep-dive — component tree, data flow, GHL integration strategy |
| **API.md** | Hermes API reference — every endpoint Hermes can call to create/manage funnels |
| **wireframes/architecture.html** | Dark-themed SVG system architecture diagram (open in browser) |
| **wireframes/dashboard-layout.html** | Dashboard UI wireframes — admin view, funnel builder, client portal (open in browser) |

---

## How to review

### Step 1: Open the wireframes
```bash
open ~/gohighlevel-agency-dashboard/wireframes/architecture.html
open ~/gohighlevel-agency-dashboard/wireframes/dashboard-layout.html
```
These are self-contained HTML files — open in any browser. No server needed.

### Step 2: Read the specs
Start with **SPEC.md** — it has the full picture. Then check **API.md** to see how Hermes will interact with the system.

### Step 3: Answer the open questions
At the bottom of **SPEC.md** there are 6 open questions. Answer those and I'll update the specs before handing to Codex.

### Step 4: Give feedback
Tell me what to change, add, or remove. Once you sign off, Codex builds the whole project.

---

## Key design decisions (decided)

1. **Hybrid GHL integration** — GHL API where supported, Playwright browser automation as fallback (like Kevin's approach)
2. **Professional dashboard style** — Dark sidebar, data tables, command palette — not glassmorphism
3. **Hermes-first API design** — Every operation has an API endpoint so I (Hermes) can do everything the dashboard can
4. **Client auth is password-based** — Simple login, novice-friendly
5. **PostgreSQL for dashboard state** — Local Postgres instance
6. **FastAPI backend** — Python 3.11+, SQLAlchemy + Alembic
7. **Template priority: Lead Gen** — Build lead gen funnel templates first

---

## Core workflow (the vision)

```
Client signs up → fills onboarding form
         ↓
Hermes (or agency) calls POST /api/clients + POST /api/funnels
         ↓
Dashboard creates funnel in GHL (API → Playwright fallback)
         ↓
Client gets roadmap URL → sees their funnel, requests changes
         ↓
Hermes processes tickets → PATCH /api/funnels to apply edits
         ↓
20 minutes/day agency management (Kevin's philosophy)
```

---

## What Codex will build (after approval)

```
gohighlevel-agency-dashboard/
├── client/          # React frontend (Vite + TypeScript + Tailwind + shadcn/ui)
│   ├── src/
│   │   ├── components/   # FunnelTable, FunnelCanvas, StepEditor, etc.
│   │   ├── pages/        # FunnelsPage, ClientsPage, TicketsPage
│   │   ├── stores/       # Zustand state management
│   │   └── lib/          # GHL client, API utilities
│   └── ...
├── server/          # Hermes API server (Express + TypeScript)
│   ├── src/
│   │   ├── routes/       # /api/funnels, /api/clients, /api/tickets
│   │   ├── services/     # GHL API client, Playwright scripts, template engine
│   │   └── middleware/    # Auth, rate limiting
│   └── ...
├── .env.example     # Required environment variables
└── README.md        # Setup instructions
```

---

## Questions? Changes?

Reply here on Telegram. Once you say "approved" or "build it", Codex gets to work.
