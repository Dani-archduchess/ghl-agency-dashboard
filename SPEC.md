# Agency Dashboard — Technical Specification

> **Project:** GoHighLevel Agency Dashboard  
> **Version:** 1.0.0-draft  
> **Status:** Awaiting review  
> **Inspired by:** Kevin Builds' OpenClaw agency automation (YouTube: UzLCSwVO_4k)

---

## 1. Project Overview

A React web dashboard that lets an agency team view and edit GoHighLevel (GHL) sales funnels, with a Hermes Agent API layer that enables programmatic funnel creation and management — so Hermes can build funnels on the team's behalf with minimal human involvement. Clients get a self-service portal for requesting funnel changes.

### Core Goals
1. **Funnel Builder** — Visually create, edit, and manage GHL funnels from the dashboard
2. **Client Self-Service** — Clients submit change requests via a ticket/roadmap portal
3. **Hermes API** — REST endpoints so the Hermes AI agent can create and modify funnels programmatically
4. **Hybrid GHL Integration** — GHL API as primary path, Playwright/OpenClaw as fallback for unsupported operations
5. **Minimal Agency Overhead** — Kevin's 20-minutes-a-day philosophy: automate everything that repeats

---

## 2. User Roles & Personas

| Role | Description | Dashboard Access |
|------|-------------|------------------|
| **Agency Admin** | You and your core team. Full CRUD on funnels, clients, and settings. | Full dashboard |
| **Agency Operator** | Junior team members. Can edit funnels but not delete or change billing. | Scoped dashboard |
| **Client** | Novice end-clients. View-only roadmap + change request submission. | Client portal only |
| **Hermes Agent** | AI agent. Creates/edits funnels via API. | API key access only |

---

## 3. System Architecture

```
┌──────────────────────────────────────────────────────┐
│                   React Dashboard                     │
│  ┌──────────┐ ┌──────────┐ ┌───────────────────┐    │
│  │  Funnel  │ │  Client  │ │   Hermes API       │    │
│  │  Builder │ │  Portal  │ │   (REST endpoints) │    │
│  └────┬─────┘ └────┬─────┘ └────────┬──────────┘    │
│       │            │               │                  │
│       └────────────┼───────────────┘                  │
│                    │                                  │
│           ┌────────▼────────┐                        │
│           │  GHL Integration │                        │
│           │  Layer (Hybrid)  │                        │
│           └────────┬────────┘                        │
└────────────────────┼─────────────────────────────────┘
                     │
          ┌──────────▼──────────┐
          │  GHL API (Primary) │
          │  Playwright (Fallback) │
          └─────────────────────┘
```

### Stack
- **Frontend:** React 18 + TypeScript + Vite
- **UI Framework:** Tailwind CSS + shadcn/ui (professional dashboard components)
- **State Management:** Zustand (lightweight, no boilerplate)
- **Backend (Hermes API):** FastAPI + Python 3.11+ (✅ decided)
- **Database:** PostgreSQL for dashboard state; no GHL data duplication
- **GHL Integration:** GHL REST API v2 + Playwright for browser automation fallback

---

## 4. Feature Modules

### 4.1 Funnel Builder (Agency Dashboard)

| Feature | Description | Priority |
|---------|-------------|----------|
| **Funnel List View** | Table/grid of all funnels across client subaccounts. Columns: name, client, status, last modified, step count | P0 |
| **Funnel Canvas** | Visual drag-and-drop builder showing funnel steps as connected nodes | P0 |
| **Step Editor** | Click a step to edit: page URL, element settings, triggers, actions | P0 |
| **Funnel Templates** | Save funnel as template → clone to new clients. Pre-built templates: Lead Gen, Booking, Ecom | P1 |
| **Bulk Operations** | Apply template to multiple clients, bulk-pause funnels | P1 |
| **Funnel Analytics** | Views, conversions, conversion rate per step. Pulled from GHL analytics API | P2 |
| **Version History** | Snapshot funnel config before edits, rollback capability | P2 |

### 4.2 Client Self-Service Portal

| Feature | Description | Priority |
|---------|-------------|----------|
| **Client Roadmap** | Each client sees their funnels, current status, and campaign timeline | P0 |
| **Change Request Form** | Client submits: "Change headline on step 2 to X", "Add new step for booking calendar" | P0 |
| **Ticket System** | Each request becomes a ticket. Client sees status: Pending → In Progress → Done | P0 |
| **Status Updates** | Auto-notify client when their request is completed (email or in-portal notification) | P1 |
| **Self-Service Edits** | Clients can edit certain pre-approved fields (text, images, colors) without ticket | P2 |

### 4.3 Hermes Agent API

| Endpoint | Method | Description | Priority |
|----------|--------|-------------|----------|
| `/api/funnels` | GET | List all funnels (with client/subaccount filter) | P0 |
| `/api/funnels` | POST | Create a new funnel from template + parameters | P0 |
| `/api/funnels/:id` | GET | Get funnel details including all steps | P0 |
| `/api/funnels/:id` | PATCH | Update funnel (steps, settings, status) | P0 |
| `/api/funnels/:id/clone` | POST | Clone existing funnel to new client subaccount | P1 |
| `/api/clients` | GET | List all clients and their subaccounts | P0 |
| `/api/clients/:id/funnels` | GET | Get funnels for a specific client | P0 |
| `/api/tickets` | GET | List pending change requests | P1 |
| `/api/tickets/:id/resolve` | POST | Mark ticket as resolved | P1 |
| `/api/templates` | GET/POST | List/create funnel templates | P1 |

### 4.4 GHL Integration Layer

| Integration Point | Method | Fallback |
|-------------------|--------|----------|
| List/create subaccounts | GHL API v2 | Playwright |
| Get/create funnel pages | GHL API v2 | Playwright |
| Update funnel step content | GHL API v2 | Playwright |
| Funnel analytics | GHL API v2 | — |
| Ad campaign management | GHL Ads API | Playwright |
| Automation triggers | Playwright (primary) | — |

---

## 5. Data Models

### Funnel
```typescript
interface Funnel {
  id: string;
  name: string;
  clientId: string;
  subaccountId: string;
  templateId?: string;
  steps: FunnelStep[];
  status: 'draft' | 'active' | 'paused';
  createdAt: string;
  updatedAt: string;
  ghlFunnelId?: string; // synced GHL funnel ID
}
```

### FunnelStep
```typescript
interface FunnelStep {
  id: string;
  funnelId: string;
  name: string;
  type: 'landing' | 'optin' | 'upsell' | 'downsell' | 'thankyou' | 'booking' | 'checkout';
  order: number;
  config: Record<string, any>; // page-specific config
  ghlPageId?: string;
}
```

### Client
```typescript
interface Client {
  id: string;
  name: string;
  companyName: string;
  subaccountId: string; // GHL subaccount
  roadmapUrl: string; // unique client portal URL
  status: 'onboarding' | 'active' | 'paused';
  createdAt: string;
}
```

### Ticket
```typescript
interface Ticket {
  id: string;
  clientId: string;
  funnelId?: string;
  request: string;
  status: 'pending' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  resolvedAt?: string;
}
```

### FunnelTemplate
```typescript
interface FunnelTemplate {
  id: string;
  name: string;
  description: string;
  category: 'lead_gen' | 'booking' | 'ecom' | 'custom';
  steps: FunnelStep[]; // without IDs — will be assigned on clone
  defaultConfig: Record<string, any>;
}
```

---

## 6. UI/UX Design System

### Layout
- **Shell:** Dark sidebar (~240px) with navigation + collapsible
- **Top bar:** Breadcrumb, global search, notifications bell
- **Main content area:** Light background (or dark mode toggle)
- **Professional aesthetic:** Data-dense where appropriate, clean spacing

### Color Palette
```
Primary:    #2563EB (Blue-600) — actions, links, selected states
Success:    #16A34A (Green-600) — active funnels, completed
Warning:    #F59E0B (Amber-500) — pending, needs attention
Danger:     #DC2626 (Red-600) — paused, errors
Neutral:    #64748B (Slate-500) — secondary text
Background: #F8FAFC (Slate-50) — main area
Sidebar:    #0F172A (Slate-900) — navigation
```

### Components (shadcn/ui)
- Data tables with sorting/filtering
- Card components for funnel previews
- Dialog sheets for step editing
- Tabs for switching funnel views
- Command palette (⌘K) for power users
- Toast notifications for operations

---

## 7. Hermes API Design

### Authentication
- API key in `Authorization: Bearer <key>` header
- Key stored in `.env` as `HERMES_API_KEY`
- Rate limited to 100 req/min

### Example: Hermes creates a funnel

```bash
POST /api/funnels
Authorization: Bearer hermes-key-123

{
  "templateId": "lead-gen-v2",
  "clientId": "client-abc",
  "name": "Summer Sale 2026",
  "overrides": {
    "step_1": { "headline": "🔥 Summer Sale — 50% Off" },
    "step_2": { "buttonText": "Claim Offer" }
  }
}
```

```json
{
  "id": "funnel-xyz",
  "name": "Summer Sale 2026",
  "status": "draft",
  "ghlFunnelId": "ghl_abc123",
  "steps": [...],
  "clientRoadmapUrl": "https://dashboard.agency.com/client/abc-123"
}
```

### Hermes → Agency workflow
1. Client tells Dani they want a funnel
2. Dani asks Hermes: "Create a lead gen funnel for Client X with summer sale theme"
3. Hermes calls POST `/api/funnels` with template + overrides
4. Dashboard creates the funnel in GHL via API (or Playwright fallback)
5. Hermes returns the roadmap URL → Dani sends to client
6. Client can review and submit change requests through the portal

---

## 8. Environment Variables

```env
# GoHighLevel
GHL_API_KEY=your_ghl_api_key
GHL_API_URL=https://rest.gohighlevel.com/v2
GHL_AGENCY_ID=your_agency_id

# Hermes API
HERMES_API_KEY=hermes-internal-key-abc123
HERMES_API_PORT=3001

# Playwright (fallback)
PLAYWRIGHT_HEADLESS=true
GHL_USERNAME=agency@email.com
GHL_PASSWORD=encrypted_password

# Dashboard
VITE_API_URL=http://localhost:3001
```

---

## 9. Project Structure

```
gohighlevel-agency-dashboard/
├── README.md                 # Overview + setup
├── SPEC.md                   # This document
├── ARCHITECTURE.md           # System architecture deep-dive
├── API.md                    # Hermes API reference
├── wireframes/               # Visual diagrams
│   ├── architecture.html     # System architecture diagram
│   └── dashboard-layout.html # Dashboard UI layout
├── .env.example              # Environment template
├── client/                   # React frontend
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── pages/            # Dashboard pages
│   │   ├── hooks/            # Custom hooks
│   │   ├── stores/           # Zustand stores
│   │   ├── lib/              # Utilities, GHL client
│   │   └── types/            # TypeScript types
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── server/                   # Hermes API server (FastAPI)
    ├── app/
    │   ├── main.py          # FastAPI app entry
    │   ├── routers/         # API routes (funnels, clients, tickets)
    │   ├── services/        # GHL integration, business logic
    │   ├── models/          # SQLAlchemy models (PostgreSQL)
    │   ├── schemas/         # Pydantic schemas
    │   ├── middleware/       # Auth, rate limiting
    │   └── db.py            # Database connection
    ├── alembic/             # Database migrations
    ├── requirements.txt
    └── alembic.ini
```

---

## 10. Decisions (from review)

1. **Backend language:** FastAPI (Python 3.11+) ✅
2. **Hosting:** Local only (localhost) ✅
3. **GHL API scope:** API keys available ✅
4. **Client auth:** Password-based login ✅
5. **Database:** PostgreSQL ✅
6. **Template priority:** Lead gen templates first ✅

---

*Approved. Proceeding to build.*
