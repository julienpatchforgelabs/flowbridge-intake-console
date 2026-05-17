export type LeadUrgency = "low" | "medium" | "high" | "critical";

export type ServiceNeeded =
  | "website"
  | "automation"
  | "integration"
  | "analytics"
  | "retainer";

export type LeadStatus = "Hot Lead" | "Warm Lead" | "Low Priority";

export type LogStatus = "success" | "failure";

export type IntegrationKey = "crm" | "slack" | "email";

export interface LeadInput {
  name: string;
  email: string;
  company: string;
  budget: number;
  message: string;
  source: string;
  urgency: LeadUrgency;
  serviceNeeded: ServiceNeeded;
}

export interface ProcessedLead extends LeadInput {
  id: string;
  createdAt: string;
  score: number;
  status: LeadStatus;
  crmSyncStatus: "sent" | "failed" | "skipped";
  notificationStatus: "sent" | "failed" | "skipped";
}

export interface IntegrationSettings {
  crmEndpoint: string;
  slackWebhookUrl: string;
  notificationEmail: string;
  crmEnabled: boolean;
  slackEnabled: boolean;
  emailEnabled: boolean;
}

export interface AutomationLog {
  id: string;
  timestamp: string;
  eventType: string;
  integration: "webhook" | "validation" | "crm" | "notification" | "settings";
  payloadSummary: string;
  status: LogStatus;
  response: string;
  errorMessage?: string;
  leadId?: string;
}

export interface IntegrationResult {
  integration: IntegrationKey;
  enabled: boolean;
  success: boolean;
  response: string;
  errorMessage?: string;
}

export interface ValidationResult {
  success: boolean;
  errors: string[];
  normalized?: LeadInput;
}

export interface WebhookProcessResponse {
  success: boolean;
  message: string;
  lead?: ProcessedLead;
  integrations: IntegrationResult[];
  errors?: string[];
}

export interface DashboardMetrics {
  totalLeadsProcessed: number;
  hotLeads: number;
  averageLeadScore: number;
  automationSuccessRate: number;
  successfulAutomations: number;
  failedAutomations: number;
}

export interface SourceInsight {
  source: string;
  count: number;
}

export interface ServiceInsight {
  service: ServiceNeeded;
  count: number;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  recentLeads: ProcessedLead[];
  recentLogs: AutomationLog[];
  settings: IntegrationSettings;
  topSources: SourceInsight[];
  serviceMix: ServiceInsight[];
}
