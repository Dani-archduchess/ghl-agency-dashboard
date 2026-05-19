export type FunnelStatus = "draft" | "active" | "paused";
export type ClientStatus = "onboarding" | "active" | "paused";
export type TicketStatus = "pending" | "in_progress" | "done";
export type Priority = "low" | "medium" | "high";
export type TemplateCategory = "lead_gen" | "booking" | "ecom" | "custom";
export type StepType = "landing" | "optin" | "upsell" | "downsell" | "thankyou" | "booking" | "checkout";

export interface FunnelStep {
  id: string;
  name: string;
  type: StepType;
  order: number;
  config: Record<string, unknown>;
  ghlPageId?: string | null;
}

export interface FunnelSummary {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  subaccountId: string;
  steps: number;
  status: FunnelStatus;
  ghlFunnelId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FunnelDetail extends Omit<FunnelSummary, "steps"> {
  templateId?: string | null;
  steps: FunnelStep[];
}

export interface Client {
  id: string;
  name: string;
  companyName: string;
  subaccountId: string;
  roadmapUrl: string;
  status: ClientStatus;
  createdAt: string;
}

export interface Ticket {
  id: string;
  clientId: string;
  clientName: string;
  funnelId?: string | null;
  funnelName?: string | null;
  request: string;
  status: TicketStatus;
  priority: Priority;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface FunnelTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  steps: Array<Record<string, unknown>>;
  defaultConfig: Record<string, unknown>;
}
