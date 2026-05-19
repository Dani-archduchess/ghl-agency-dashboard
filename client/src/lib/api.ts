import type { Client, FunnelDetail, FunnelSummary, FunnelTemplate, Ticket } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const API_KEY = localStorage.getItem("hermes_api_key") ?? "hermes-internal-key-abc123";

type ApiOptions = RequestInit & { auth?: boolean };

async function request<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (options.auth !== false) headers.set("Authorization", `Bearer ${API_KEY}`);
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || response.statusText);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; ghlConnected: boolean; uptime: number }>("/api/health", { auth: false }),
  funnels: () => request<{ funnels: FunnelSummary[]; total: number }>("/api/funnels"),
  funnel: (id: string) => request<FunnelDetail>(`/api/funnels/${id}`),
  createFunnel: (body: { templateId: string; clientId: string; name: string; overrides?: Record<string, unknown> }) =>
    request<FunnelDetail & { clientRoadmapUrl: string }>("/api/funnels", { method: "POST", body: JSON.stringify(body) }),
  updateFunnel: (id: string, body: Record<string, unknown>) => request<FunnelDetail>(`/api/funnels/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  clients: () => request<Client[]>("/api/clients"),
  client: (id: string) => request<Client & { funnels: FunnelDetail[]; tickets: Ticket[] }>(`/api/clients/${id}`),
  clientPortal: (id: string) => request<{ client: Client; funnels: FunnelDetail[]; tickets: Ticket[] }>(`/api/clients/${id}/portal`, { auth: false }),
  clientLogin: (id: string, password: string) => request<{ client: Client }>(`/api/clients/${id}/login`, { method: "POST", body: JSON.stringify({ password }), auth: false }),
  templates: () => request<FunnelTemplate[]>("/api/templates"),
  tickets: () => request<Ticket[]>("/api/tickets"),
  createTicket: (body: { clientId: string; funnelId?: string; request: string; priority: string }) =>
    request<Ticket>("/api/tickets", { method: "POST", body: JSON.stringify(body), auth: false }),
  patchTicket: (id: string, status: string) => request<Ticket>(`/api/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  resolveTicket: (id: string, message: string) => request<Ticket>(`/api/tickets/${id}/resolve`, { method: "POST", body: JSON.stringify({ message }) }),
};
