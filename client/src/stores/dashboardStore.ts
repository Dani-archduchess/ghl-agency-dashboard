import { create } from "zustand";

import { api } from "../lib/api";
import type { Client, FunnelDetail, FunnelSummary, FunnelTemplate, Ticket } from "../types";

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
  updateFunnel: (id: string, payload: Record<string, unknown>) => Promise<void>;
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
  async updateFunnel(id, payload) {
    const activeFunnel = await api.updateFunnel(id, payload);
    set({ activeFunnel });
    await get().loadDashboard();
  },
  async setTicketStatus(id, status) {
    await api.patchTicket(id, status);
    const tickets = await api.tickets();
    set({ tickets });
  },
}));
