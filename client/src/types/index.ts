export type FunnelStatus = "draft" | "active" | "paused" | "complete";
export type ClientStatus = "onboarding" | "active" | "paused";
export type TicketStatus = "pending" | "in_progress" | "done";
export type Priority = "low" | "medium" | "high";
export type TemplateCategory = "lead_gen" | "booking" | "ecom" | "product_launch" | "custom";
export type StepStatus = "pending" | "in_progress" | "completed" | "failed";
export type CompletedBy = "agent" | "human";

export interface FunnelStep {
  id: string;
  name: string;
  order: number;
  description: string | null;
  agent_instructions: string | null;
  status: StepStatus;
  output: Record<string, unknown>;
  completed_at: string | null;
  completed_by: CompletedBy | null;
  notes: string | null;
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
  phone: string | null;
  email: string | null;
  subaccountId: string;
  roadmapUrl: string;
  status: ClientStatus;
  createdAt: string;
  lastActivityAt: string | null;
  tags: string[] | null;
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
  steps: TemplateStepTemplate[];
  defaultConfig: Record<string, unknown>;
}

export interface TemplateStepTemplate {
  key?: string | null;
  name: string;
  order?: number | null;
  description: string;
  agent_instructions: string;
}

export interface FunnelStepAnalytics {
  stepId: string;
  stepName: string;
  views: number;
  conversions: number;
  conversionRate: number;
}
