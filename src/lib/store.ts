import {
  buildProcessedLead,
  simulateIntegrations,
  validateLeadPayload,
} from "@/lib/automation";
import type {
  AutomationLog,
  DashboardData,
  DashboardMetrics,
  IntegrationSettings,
  ProcessedLead,
  ServiceInsight,
  SourceInsight,
  WebhookProcessResponse,
} from "@/types";

let settingsState: IntegrationSettings = {
  crmEndpoint: "https://api.flowbridge.app/v1/intake-desk",
  slackWebhookUrl: "https://hooks.flowbridge.app/services/ops-desk",
  notificationEmail: "desk@flowbridge.app",
  crmEnabled: true,
  slackEnabled: true,
  emailEnabled: true,
};

const seededLeads: ProcessedLead[] = [
  {
    id: "lead_1001",
    createdAt: "2025-05-17T08:30:00.000Z",
    name: "Mila De Smet",
    email: "mila@atelierdock.be",
    company: "Atelier Dock",
    budget: 28000,
    message:
      "We need incoming quote requests checked, enriched, pushed into our deal pipeline, and posted to Slack for the account team.",
    source: "Campaign Landing Page",
    urgency: "critical",
    serviceNeeded: "integration",
    score: 100,
    status: "Hot Lead",
    crmSyncStatus: "sent",
    notificationStatus: "sent",
  },
  {
    id: "lead_1002",
    createdAt: "2025-05-17T09:12:00.000Z",
    name: "Jonas Peeters",
    email: "jonas@meridiancare.eu",
    company: "Meridian Care",
    budget: 12000,
    message:
      "We want a follow-up sequence after intake forms are submitted so the team stops replying manually.",
    source: "Google Search Ad",
    urgency: "high",
    serviceNeeded: "automation",
    score: 69,
    status: "Warm Lead",
    crmSyncStatus: "sent",
    notificationStatus: "sent",
  },
  {
    id: "lead_1003",
    createdAt: "2025-05-17T10:40:00.000Z",
    name: "Sanne Jacobs",
    email: "sanne@northbrickstudio.be",
    company: "Northbrick Studio",
    budget: 4200,
    message:
      "We mainly want a small internal view that shows what came in, what was routed, and what failed.",
    source: "Architect Referral",
    urgency: "medium",
    serviceNeeded: "analytics",
    score: 44,
    status: "Low Priority",
    crmSyncStatus: "sent",
    notificationStatus: "sent",
  },
  {
    id: "lead_1004",
    createdAt: "2025-05-17T11:05:00.000Z",
    name: "Pieter Maes",
    email: "pieter@routewise-logistics.eu",
    company: "Routewise Logistics",
    budget: 18000,
    message:
      "Our dispatch desk needs incoming quote requests pushed into the pipeline with urgency-based routing for operations.",
    source: "Operations Webinar",
    urgency: "high",
    serviceNeeded: "automation",
    score: 79,
    status: "Warm Lead",
    crmSyncStatus: "sent",
    notificationStatus: "sent",
  },
  {
    id: "lead_1005",
    createdAt: "2025-05-17T12:18:00.000Z",
    name: "Emma Verhoeven",
    email: "emma@carenorthgroup.eu",
    company: "CareNorth Group",
    budget: 32000,
    message:
      "We need intake forms validated, synced into HubSpot later, and routed to the correct regional manager.",
    source: "Partner Referral",
    urgency: "critical",
    serviceNeeded: "integration",
    score: 100,
    status: "Hot Lead",
    crmSyncStatus: "sent",
    notificationStatus: "sent",
  },
  {
    id: "lead_1006",
    createdAt: "2025-05-17T13:02:00.000Z",
    name: "Lars Mertens",
    email: "lars@atlasbookkeeping.be",
    company: "Atlas Bookkeeping",
    budget: 6500,
    message:
      "Looking for an internal desk that shows submissions, team alerts, and missed handoffs in one place.",
    source: "Organic Search",
    urgency: "medium",
    serviceNeeded: "analytics",
    score: 54,
    status: "Low Priority",
    crmSyncStatus: "sent",
    notificationStatus: "sent",
  },
];

const seededLogs: AutomationLog[] = [
  {
    id: "log_2001",
    timestamp: "2025-05-17T08:30:02.000Z",
    eventType: "webhook.processed",
    integration: "webhook",
    payloadSummary: "Atelier Dock request scored and distributed.",
    status: "success",
    response: "Request processed, routed to the pipeline, and notifications sent.",
    leadId: "lead_1001",
  },
  {
    id: "log_2002",
    timestamp: "2025-05-17T08:30:02.000Z",
    eventType: "crm.sync",
    integration: "crm",
    payloadSummary: "Atelier Dock pushed into the pipeline workspace.",
    status: "success",
    response: "Pipeline record created successfully.",
    leadId: "lead_1001",
  },
  {
    id: "log_2003",
    timestamp: "2025-05-17T09:12:04.000Z",
    eventType: "notification.dispatch",
    integration: "notification",
    payloadSummary: "Meridian Care alert sent to Slack and email.",
    status: "success",
    response: "Notifications delivered.",
    leadId: "lead_1002",
  },
  {
    id: "log_2004",
    timestamp: "2025-05-17T10:40:03.000Z",
    eventType: "validation.accepted",
    integration: "validation",
    payloadSummary: "Northbrick Studio payload passed validation.",
    status: "success",
    response: "Payload normalized and queued for automation.",
    leadId: "lead_1003",
  },
  {
    id: "log_2005",
    timestamp: "2025-05-17T11:15:27.000Z",
    eventType: "crm.sync",
    integration: "crm",
    payloadSummary: "Routewise Logistics pipeline sync attempted.",
    status: "failure",
    response: "Pipeline sync request rejected.",
    errorMessage: "CRM endpoint returned a 503 temporary outage.",
    leadId: "lead_1004",
  },
  {
    id: "log_2006",
    timestamp: "2025-05-17T12:18:05.000Z",
    eventType: "webhook.processed",
    integration: "webhook",
    payloadSummary: "CareNorth Group routed to enterprise intake workflow.",
    status: "success",
    response: "Request processed, routed to the pipeline, and notifications sent.",
    leadId: "lead_1005",
  },
  {
    id: "log_2007",
    timestamp: "2025-05-17T12:18:05.000Z",
    eventType: "notification.dispatch",
    integration: "notification",
    payloadSummary: "CareNorth Group team notified in Slack and email.",
    status: "success",
    response: "Notifications delivered to intake channel and shared inbox.",
    leadId: "lead_1005",
  },
  {
    id: "log_2008",
    timestamp: "2025-05-17T13:02:06.000Z",
    eventType: "webhook.partial_failure",
    integration: "webhook",
    payloadSummary: "Atlas Bookkeeping processed with one notification issue.",
    status: "failure",
    response: "Request processed with one or more integration failures.",
    errorMessage: "Email provider rejected the notification payload.",
    leadId: "lead_1006",
  },
];

let leadsState = [...seededLeads];
let logsState = [...seededLogs];

function createLog(log: Omit<AutomationLog, "id" | "timestamp">): AutomationLog {
  return {
    ...log,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };
}

function getMetrics(): DashboardMetrics {
  const totalLeadsProcessed = leadsState.length;
  const hotLeads = leadsState.filter((lead) => lead.status === "Hot Lead").length;
  const averageLeadScore =
    totalLeadsProcessed === 0
      ? 0
      : Math.round(
          leadsState.reduce((total, lead) => total + lead.score, 0) /
            totalLeadsProcessed,
        );

  const webhookLogs = logsState.filter((log) => log.integration === "webhook");
  const successfulAutomations = webhookLogs.filter(
    (log) => log.status === "success",
  ).length;
  const failedAutomations = webhookLogs.filter(
    (log) => log.status === "failure",
  ).length;
  const attempts = successfulAutomations + failedAutomations;

  return {
    totalLeadsProcessed,
    hotLeads,
    averageLeadScore,
    successfulAutomations,
    failedAutomations,
    automationSuccessRate:
      attempts === 0 ? 100 : Math.round((successfulAutomations / attempts) * 100),
  };
}

function getTopSources(): SourceInsight[] {
  const sourceMap = new Map<string, number>();

  for (const lead of leadsState) {
    sourceMap.set(lead.source, (sourceMap.get(lead.source) ?? 0) + 1);
  }

  return [...sourceMap.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
}

function getServiceMix(): ServiceInsight[] {
  const serviceMap = new Map<ProcessedLead["serviceNeeded"], number>();

  for (const lead of leadsState) {
    serviceMap.set(
      lead.serviceNeeded,
      (serviceMap.get(lead.serviceNeeded) ?? 0) + 1,
    );
  }

  return [...serviceMap.entries()]
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => b.count - a.count);
}

export function getSettings() {
  return settingsState;
}

export function updateSettings(nextSettings: IntegrationSettings) {
  settingsState = nextSettings;
  logsState = [
    createLog({
      eventType: "settings.updated",
      integration: "settings",
      payloadSummary: "Connector settings were updated from the settings page.",
      status: "success",
      response: "Settings saved for this local session.",
    }),
    ...logsState,
  ];

  return settingsState;
}

export function getDashboardData(): DashboardData {
  return {
    metrics: getMetrics(),
    recentLeads: [...leadsState]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 6),
    recentLogs: [...logsState]
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
      .slice(0, 8),
    settings: settingsState,
    topSources: getTopSources(),
    serviceMix: getServiceMix(),
  };
}

export function getLogs(status?: "success" | "failure") {
  const nextLogs = [...logsState].sort(
    (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp),
  );

  return status ? nextLogs.filter((log) => log.status === status) : nextLogs;
}

export async function processLeadWebhook(
  payload: unknown,
): Promise<{ status: number; body: WebhookProcessResponse }> {
  const validation = validateLeadPayload(payload);

  if (!validation.success || !validation.normalized) {
    logsState = [
      createLog({
        eventType: "validation.rejected",
        integration: "validation",
        payloadSummary: "Inbound request failed validation.",
        status: "failure",
        response: "Payload rejected before automation could begin.",
        errorMessage: validation.errors.join(" "),
      }),
      ...logsState,
    ];

    return {
      status: 422,
      body: {
        success: false,
        message: "Request payload failed validation.",
        errors: validation.errors,
        integrations: [],
      },
    };
  }

  const lead = buildProcessedLead(validation.normalized);

  logsState = [
    createLog({
      eventType: "validation.accepted",
      integration: "validation",
      payloadSummary: `${lead.company} payload passed validation.`,
      status: "success",
      response: "Request payload validated and normalized.",
      leadId: lead.id,
    }),
    ...logsState,
  ];

  const integrations = await simulateIntegrations(lead, settingsState);
  const crmResult = integrations.find((item) => item.integration === "crm");
  const notificationResults = integrations.filter(
    (item) => item.integration === "slack" || item.integration === "email",
  );

  lead.crmSyncStatus =
    crmResult?.enabled === false
      ? "skipped"
      : crmResult?.success
        ? "sent"
        : "failed";
  lead.notificationStatus = notificationResults.every((item) => !item.enabled)
    ? "skipped"
    : notificationResults.every((item) => item.success)
      ? "sent"
      : "failed";

  leadsState = [lead, ...leadsState];

  const integrationLogs = integrations.map((result) =>
    createLog({
      eventType:
        result.integration === "crm"
          ? "crm.sync"
          : "notification.dispatch",
      integration: result.integration === "crm" ? "crm" : "notification",
      payloadSummary:
        result.integration === "crm"
          ? `${lead.company} synced to the CRM workspace.`
          : `${lead.company} ${result.integration} notification attempted.`,
      status: result.success ? "success" : "failure",
      response: result.response,
      errorMessage: result.errorMessage,
      leadId: lead.id,
    }),
  );

  const allSuccessful = integrations.every((result) => result.success);

  logsState = [
    createLog({
      eventType: allSuccessful ? "webhook.processed" : "webhook.partial_failure",
      integration: "webhook",
      payloadSummary: `${lead.company} request processed with score ${lead.score}.`,
      status: allSuccessful ? "success" : "failure",
      response: allSuccessful
        ? "Request processed, synced, and notifications completed."
        : "Request processed with one or more integration failures.",
      errorMessage: allSuccessful
        ? undefined
        : integrations
            .filter((result) => !result.success)
            .map((result) => result.errorMessage)
            .filter(Boolean)
            .join(" "),
      leadId: lead.id,
    }),
    ...integrationLogs,
    ...logsState,
  ];

  return {
    status: allSuccessful ? 200 : 207,
    body: {
      success: allSuccessful,
      message: allSuccessful
        ? "Request processed successfully."
        : "Request processed with partial connector failures.",
      lead,
      integrations,
    },
  };
}
