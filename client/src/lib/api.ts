import type { Client, ClientStatus, FunnelDetail, FunnelStep, FunnelStepAnalytics, FunnelSummary, FunnelTemplate, TemplateCategory, TemplateStepTemplate, Ticket } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const API_KEY = localStorage.getItem("hermes_api_key") ?? "hermes-internal-key-abc123";

type ApiOptions = RequestInit & { auth?: boolean };

export interface TemplatePayload {
  id?: string;
  funnelId?: string;
  name: string;
  description?: string;
  category?: TemplateCategory;
  steps?: TemplateStepTemplate[];
  defaultConfig?: Record<string, unknown>;
}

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
  funnelAnalytics: (id: string) => request<{ funnelId: string; analytics: FunnelStepAnalytics[] }>(`/api/funnels/${id}/analytics`),
  createFunnel: (body: { templateId: string; clientId: string; name: string; overrides?: Record<string, unknown> }) =>
    request<FunnelDetail & { clientRoadmapUrl: string }>("/api/funnels", { method: "POST", body: JSON.stringify(body) }),
  deleteFunnel: (id: string) => request<void>(`/api/funnels/${id}`, { method: "DELETE" }),
  updateFunnel: (id: string, body: Record<string, unknown>) => request<FunnelDetail>(`/api/funnels/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  clients: () => request<Client[]>("/api/clients"),
  createClient: (body: { name: string; companyName: string; phone?: string; email?: string; subaccountId: string; password: string; status: ClientStatus; tags?: string[] }) =>
    request<Client>("/api/clients", { method: "POST", body: JSON.stringify(body) }),
  deleteClient: (id: string) => request<void>(`/api/clients/${id}`, { method: "DELETE" }),
  client: (id: string) => request<Client & { funnels: FunnelDetail[]; tickets: Ticket[] }>(`/api/clients/${id}`),
  clientPortal: (id: string) => request<{ client: Client; funnels: FunnelDetail[]; tickets: Ticket[] }>(`/api/clients/${id}/portal`, { auth: false }),
  clientLogin: (id: string, password: string) => request<{ client: Client }>(`/api/clients/${id}/login`, { method: "POST", body: JSON.stringify({ password }), auth: false }),
  templates: () => request<FunnelTemplate[]>("/api/templates"),
  createTemplate: (body: TemplatePayload) =>
    request<FunnelTemplate>("/api/templates", { method: "POST", body: JSON.stringify(body) }),
  updateTemplate: (id: string, body: TemplatePayload) =>
    request<FunnelTemplate>(`/api/templates/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteTemplate: (id: string) => request<void>(`/api/templates/${id}`, { method: "DELETE" }),
  updateFunnelStep: (funnelId: string, stepId: string, body: { status?: string; output?: Record<string, unknown>; notes?: string; completed_by?: string }) =>
    request<FunnelStep>(`/api/funnels/${funnelId}/steps/${stepId}`, { method: "PATCH", body: JSON.stringify(body) }),
  tickets: () => request<Ticket[]>("/api/tickets"),
  createTicket: (body: { clientId: string; funnelId?: string; request: string; priority: string }) =>
    request<Ticket>("/api/tickets", { method: "POST", body: JSON.stringify(body), auth: false }),
  patchTicket: (id: string, status: string) => request<Ticket>(`/api/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  resolveTicket: (id: string, message: string) => request<Ticket>(`/api/tickets/${id}/resolve`, { method: "POST", body: JSON.stringify({ message }) }),
};
