import { create } from "zustand";

import { api, type TemplatePayload } from "../lib/api";
import type { Client, ClientStatus, FunnelDetail, FunnelSummary, FunnelTemplate, Ticket } from "../types";

interface DashboardState {
  funnels: FunnelSummary[];
  activeFunnel?: FunnelDetail;
  clients: Client[];
  templates: FunnelTemplate[];
  tickets: Ticket[];
  loading: boolean;
  loadDashboard: () => Promise<void>;
  loadFunnel: (id: string) => Promise<void>;
  createFunnel: (payload: { templateId: string; clientId: string; name: string }) => Promise<void>;
  deleteFunnel: (id: string) => Promise<void>;
  createClient: (payload: { name: string; companyName: string; phone?: string; email?: string; subaccountId: string; password: string; status: ClientStatus; tags?: string[] }) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  createTemplate: (payload: TemplatePayload) => Promise<void>;
  updateTemplate: (id: string, payload: TemplatePayload) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  updateFunnel: (id: string, payload: Record<string, unknown>) => Promise<void>;
  updateFunnelStep: (funnelId: string, stepId: string, payload: { status?: string; output?: Record<string, unknown>; notes?: string; completed_by?: string }) => Promise<void>;
  setTicketStatus: (id: string, status: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  funnels: [],
  clients: [],
  templates: [],
  tickets: [],
  loading: false,
  async loadDashboard() {
    set({ loading: true });
    const [funnels, clients, templates, tickets] = await Promise.all([api.funnels(), api.clients(), api.templates(), api.tickets()]);
    set({ funnels: funnels.funnels, clients, templates, tickets, loading: false });
  },
  async loadFunnel(id) {
    set({ activeFunnel: await api.funnel(id) });
  },
  async createFunnel(payload) {
    await api.createFunnel(payload);
    await get().loadDashboard();
  },
  async deleteFunnel(id) {
    await api.deleteFunnel(id);
    await get().loadDashboard();
  },
  async createClient(payload) {
    await api.createClient(payload);
    await get().loadDashboard();
  },
  async deleteClient(id) {
    await api.deleteClient(id);
    await get().loadDashboard();
  },
  async createTemplate(payload) {
    await api.createTemplate(payload);
    await get().loadDashboard();
  },
  async updateTemplate(id, payload) {
    await api.updateTemplate(id, payload);
    await get().loadDashboard();
  },
  async deleteTemplate(id) {
    await api.deleteTemplate(id);
    await get().loadDashboard();
  },
  async updateFunnel(id, payload) {
    const activeFunnel = await api.updateFunnel(id, payload);
    set({ activeFunnel });
    await get().loadDashboard();
  },
  async updateFunnelStep(funnelId, stepId, payload) {
    await api.updateFunnelStep(funnelId, stepId, payload);
    if (get().activeFunnel?.id === funnelId) {
      set({ activeFunnel: await api.funnel(funnelId) });
    }
  },
  async setTicketStatus(id, status) {
    await api.patchTicket(id, status);
    const tickets = await api.tickets();
    set({ tickets });
  },
}));
