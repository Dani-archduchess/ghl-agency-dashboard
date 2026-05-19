# Architecture — Agency Dashboard

> Deep-dive into system design, data flow, and component relationships.

---

## 1. High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     BROWSER (Dashboard)                       │
│                                                               │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐   │
│  │ Admin Views  │  │ Client Portal│  │  Hermes API (dev) │   │
│  │              │  │ (public)     │  │                   │   │
│  │ • Funnels    │  │ • Roadmap    │  │ • CRUD endpoints  │   │
│  │ • Clients    │  │ • Tickets    │  │ • Template engine │   │
│  │ • Templates  │  │ • Status     │  │ • GHL proxy       │   │
│  └──────┬───────┘  └──────┬───────┘  └────────┬──────────┘   │
│         │                 │                    │               │
│         └─────────────────┼────────────────────┘               │
│                           │                                    │
└───────────────────────────┼────────────────────────────────────┘
                            │
                   ┌────────▼────────┐
                   │  Express/FastAPI │
                   │  Hermes API      │
                   │  Server :3001    │
                   └────────┬────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
     ┌────────▼──────┐ ┌───▼──────┐ ┌───▼──────────┐
     │  GHL REST API  │ │ Playwright│ │  SQLite DB   │
     │  (Primary)     │ │ (Fallback)│ │  (Dashboard  │
     │                │ │           │ │   state)     │
     └────────────────┘ └──────────┘ └──────────────┘
```

---

## 2. Data Flow: Hermes Creates a Funnel

```
   Dani (Telegram)
        │
        │ "Create lead gen funnel for Client X"
        ▼
   ┌──────────┐
   │  Hermes  │ ──── POST /api/funnels ────▶  Hermes API Server
   └──────────┘                                    │
                                                    │ 1. Load template
                                                    │ 2. Validate params
                                                    │ 3. Create in SQLite
                                                    │
                                          ┌─────────▼─────────┐
                                          │  GHL Integration   │
                                          │  Layer             │
                                          └─────────┬─────────┘
                                                    │
                                          ┌─────────▼─────────┐
                                          │ TRY: GHL API       │
                                          │ POST /funnels      │
                                          │   ↓                │
                                          │ CATCH: Playwright  │
                                          │   Opens browser    │
                                          │   Creates funnel   │
                                          │   In GHL UI        │
                                          └─────────┬─────────┘
                                                    │
                                          ┌─────────▼─────────┐
                                          │ Update SQLite      │
                                          │ with ghlFunnelId   │
                                          │ Return to Hermes   │
                                          └───────────────────┘
```

---

## 3. Component Tree (React)

```
<App>
  <AuthProvider>
    <Router>
      {/* Admin Routes */}
      <DashboardLayout>
        <Sidebar />
        <TopBar>
          <Breadcrumb />
          <Search />
          <Notifications />
        </TopBar>
        <main>
          <Route path="/funnels">
            <FunnelsListPage>
              <FunnelTable />
              <CreateFunnelDialog />
            </FunnelsListPage>
            <Route path="/funnels/:id">
              <FunnelEditorPage>
                <FunnelCanvas />
                <StepEditorPanel />
                <FunnelAnalytics />
              </FunnelEditorPage>
            </Route>
          </Route>
          <Route path="/clients">
            <ClientsPage />
          </Route>
          <Route path="/templates">
            <TemplatesPage />
          </Route>
          <Route path="/tickets">
            <TicketsPage />
          </Route>
        </main>
      </DashboardLayout>

      {/* Client Routes */}
      <Route path="/client/:clientId">
        <ClientPortalLayout>
          <ClientRoadmap />
          <TicketForm />
          <TicketStatus />
        </ClientPortalLayout>
      </Route>
    </Router>
  </AuthProvider>
</App>
```

---

## 4. State Architecture (Zustand Stores)

```
stores/
├── funnelStore.ts       # Funnels list, active funnel, CRUD
├── clientStore.ts       # Clients list, active client
├── templateStore.ts     # Templates
├── ticketStore.ts       # Tickets with client filter
├── authStore.ts         # Current user role, session
└── uiStore.ts           # Sidebar collapsed, theme, toasts
```

---

## 5. GHL Integration Layer Design

```typescript
// Architecture: Strategy Pattern with fallback chain

interface GHLIntegration {
  createFunnel(subaccountId: string, config: FunnelConfig): Promise<GHLFunnel>;
  updateFunnelStep(ghlFunnelId: string, stepId: string, updates: StepUpdates): Promise<void>;
  getFunnelAnalytics(ghlFunnelId: string): Promise<FunnelAnalytics>;
  // ...
}

class HybridGHLIntegration implements GHLIntegration {
  private api: GHLAPIClient;
  private playwright: PlaywrightClient;

  async createFunnel(...args) {
    try {
      return await this.api.createFunnel(...args);
    } catch (error) {
      if (error instanceof APINotSupportedError) {
        return await this.playwright.createFunnel(...args);
      }
      throw error;
    }
  }
}
```

### Playwright Scripts (SOP-based)
- Pre-recorded Playwright scripts for operations GHL API doesn't support
- Scripts stored as JSON recordings (Kevin's approach)
- Each script has a unique `actionId` matching its purpose
- Runs headless Chrome, waits for selectors, handles edge cases
- Kevin's key insight: keep Chrome always running to avoid cold-start delays

---

## 6. API Layer Design

```
server/src/
├── routes/
│   ├── funnels.ts        # /api/funnels/*
│   ├── clients.ts        # /api/clients/*
│   ├── templates.ts      # /api/templates/*
│   ├── tickets.ts        # /api/tickets/*
│   └── health.ts         # /api/health
├── services/
│   ├── ghl/
│   │   ├── api-client.ts       # GHL REST API wrapper
│   │   ├── playwright.ts       # Playwright automation
│   │   └── fallback-chain.ts   # API → Playwright fallback logic
│   ├── funnel-service.ts       # Business logic for funnels
│   ├── client-service.ts       # Client management
│   └── template-engine.ts      # Template cloning + variable interpolation
├── middleware/
│   ├── auth.ts                 # API key validation (Hermes) + session (dashboard)
│   ├── rate-limit.ts           # 100 req/min for API
│   └── error-handler.ts        # Centralized error formatting
└── db/
    ├── connection.ts           # SQLite connection (better-sqlite3)
    ├── schema.sql              # Table definitions
    └── migrations/             # Schema migrations
```

---

## 7. Security Considerations

| Concern | Solution |
|---------|----------|
| **API key exposure** | `.env` only, never committed. Hermes reads from env. |
| **GHL credentials on disk** | Encrypted at rest using node `crypto` with master key in env |
| **Client portal access** | Token-based URLs: `/client/:clientId?token=xyz`. No login needed for novices. |
| **Dashboard session** | Simple JWT with role-based access. Short expiry (24h). |
| **CORS** | Only allow dashboard origin + localhost |
| **Rate limiting** | 100 req/min for Hermes API, 30 req/min for client portal |

---

## 8. Deployment Options

### Option A: Local (MVP)
- `npm run dev` for dashboard (Vite :5173)
- `npm run server` for API (Node :3001)
- SQLite file in project root
- Playwright needs Chrome installed

### Option B: Self-Hosted VPS
- Nginx reverse proxy → dashboard (static) + API (proxy pass)
- PM2 process manager for API server
- SQLite still fine for single-agency use

### Option C: Cloud (future)
- Vercel for React frontend
- Railway/Render for API server
- Turso (libsql) for distributed SQLite
- Or PostgreSQL for multi-agency

---

*This architecture supports the "Kevin Builds" approach: automate relentlessly, keep humans out of repetitive work, and give clients a self-service communication channel.*
