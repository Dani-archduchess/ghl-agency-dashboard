# Hermes Agent API Reference

> REST API endpoints for Hermes to programmatically manage GoHighLevel funnels and clients.

---

## Authentication

All API requests require:
```
Authorization: Bearer <HERMES_API_KEY>
Content-Type: application/json
```

Key stored in `.env` as `HERMES_API_KEY`. Configure Hermes with:
```bash
hermes config set HERMES_API_BASE_URL=http://localhost:3001
hermes config set HERMES_API_KEY=hermes-internal-key-abc123
```

---

## Endpoints

### Health

```http
GET /api/health
```
**Response:** `{ "status": "ok", "ghlConnected": true, "uptime": 84321 }`

---

### Funnels

#### List Funnels
```http
GET /api/funnels?clientId=<id>&status=<status>&search=<term>
```
**Response:**
```json
{
  "funnels": [
    {
      "id": "funnel-abc",
      "name": "Summer Sale 2026",
      "clientId": "client-xyz",
      "clientName": "Acme Corp",
      "subaccountId": "ghl_sub_123",
      "steps": 6,
      "status": "active",
      "ghlFunnelId": "ghl_funnel_456",
      "createdAt": "2026-05-15T10:30:00Z",
      "updatedAt": "2026-05-19T14:22:00Z"
    }
  ],
  "total": 1
}
```

#### Create Funnel
```http
POST /api/funnels
```
**Body:**
```json
{
  "templateId": "lead-gen-v2",
  "clientId": "client-xyz",
  "name": "Summer Sale 2026",
  "overrides": {
    "step_1": {
      "headline": "🔥 Summer Sale — 50% Off",
      "subheadline": "Limited time offer"
    },
    "step_2": {
      "buttonText": "Claim Offer",
      "buttonColor": "#DC2626"
    }
  }
}
```
**Response:**
```json
{
  "id": "funnel-abc",
  "name": "Summer Sale 2026",
  "clientId": "client-xyz",
  "status": "draft",
  "ghlFunnelId": "ghl_funnel_456",
  "steps": [
    {
      "id": "step-1",
      "name": "Landing Page",
      "type": "landing",
      "order": 1,
      "config": {
        "headline": "🔥 Summer Sale — 50% Off",
        "subheadline": "Limited time offer"
      }
    }
  ],
  "clientRoadmapUrl": "https://dashboard.agency.com/client/client-xyz?token=abc123"
}
```

#### Get Funnel
```http
GET /api/funnels/:id
```
Returns full funnel with all steps and configurations.

#### Update Funnel
```http
PATCH /api/funnels/:id
```
**Body (partial update):**
```json
{
  "name": "Updated Name",
  "status": "active",
  "steps": {
    "step-1": {
      "config": {
        "headline": "New Headline"
      }
    }
  }
}
```

#### Clone Funnel
```http
POST /api/funnels/:id/clone
```
**Body:**
```json
{
  "targetClientId": "client-other",
  "name": "Cloned Funnel Name"
}
```

#### Delete Funnel
```http
DELETE /api/funnels/:id
```
Soft-deletes (archives) the funnel. Requires admin role.

---

### Clients

#### List Clients
```http
GET /api/clients?status=<status>&search=<term>
```

#### Get Client
```http
GET /api/clients/:id
```
Includes client's funnels, tickets, and roadmap URL.

#### Get Client Funnels
```http
GET /api/clients/:id/funnels
```

#### Onboard Client (Hermes-only)
```http
POST /api/clients
```
**Body:**
```json
{
  "name": "Jane Smith",
  "companyName": "Acme Corp",
  "subaccountId": "ghl_sub_123",
  "onboardingTemplateId": "new-client-v1"
}
```
Creates client record AND kicks off onboarding funnel creation.

---

### Templates

#### List Templates
```http
GET /api/templates?category=<category>
```

#### Create Template
```http
POST /api/templates
```
Save an existing funnel as a reusable template.

---

### Tickets

#### List Tickets
```http
GET /api/tickets?clientId=<id>&status=<status>
```

#### Get Ticket
```http
GET /api/tickets/:id
```

#### Resolve Ticket
```http
POST /api/tickets/:id/resolve
```
**Body:**
```json
{
  "message": "Changed headline to '50% Off Summer Sale' on step 1",
  "funnelChanges": {
    "funnelId": "funnel-abc",
    "steps": { "step-1": { "config": { "headline": "50% Off Summer Sale" } } }
  }
}
```
Resolves ticket AND applies the requested funnel changes.

---

## Error Responses

All errors follow:
```json
{
  "error": {
    "code": "FUNNEL_NOT_FOUND",
    "message": "No funnel found with id 'funnel-xyz'",
    "status": 404
  }
}
```

### Error Codes
| Code | Status | Meaning |
|------|--------|---------|
| `UNAUTHORIZED` | 401 | Missing/invalid API key |
| `FORBIDDEN` | 403 | Role lacks permission |
| `NOT_FOUND` | 404 | Resource doesn't exist |
| `VALIDATION_ERROR` | 400 | Invalid request body |
| `GHL_API_ERROR` | 502 | GHL API returned an error |
| `GHL_PLAYWRIGHT_ERROR` | 502 | Both API and Playwright failed |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Hermes Workflow Examples

### Example 1: Dani asks Hermes to create a funnel

```
User: "Create a lead gen funnel for Acme Corp with their summer sale"

Hermes internal reasoning:
  1. Look up client "Acme Corp" → GET /api/clients?search=Acme
  2. Get lead gen template → GET /api/templates?category=lead_gen
  3. Create funnel → POST /api/funnels with template + overrides
  4. Return URL to Dani

Hermes response: "✅ Created 'Summer Sale 2026' funnel for Acme Corp. 
  6 steps, status: draft. Client roadmap: https://..."
```

### Example 2: Client requests a change

```
Client: "Change the button on my landing page to 'Get Started Now'"

System creates ticket → Hermes can process:
  1. GET /api/tickets?status=pending
  2. POST /api/tickets/:id/resolve with funnelChanges
  3. GHL integration updates the actual funnel page
  4. Client sees "Done" on their roadmap
```

### Example 3: Bulk onboard 3 clients

```
Dani: "Onboard these 3 new clients: Client A, B, C"

Hermes loops:
  for each client:
    POST /api/clients (creates client + kicks off onboarding)
  returns summary of all 3
```

---

## Testing the API

```bash
# Health check
curl http://localhost:3001/api/health -H "Authorization: Bearer hermes-key"

# List funnels
curl http://localhost:3001/api/funnels -H "Authorization: Bearer hermes-key"

# Create funnel
curl -X POST http://localhost:3001/api/funnels \
  -H "Authorization: Bearer hermes-key" \
  -H "Content-Type: application/json" \
  -d '{"templateId":"lead-gen-v2","clientId":"client-xyz","name":"Test Funnel"}'
```
