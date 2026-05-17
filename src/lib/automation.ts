import type {
  IntegrationResult,
  IntegrationSettings,
  LeadInput,
  LeadStatus,
  ProcessedLead,
  ServiceNeeded,
  ValidationResult,
} from "@/types";
import { wait } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toSentenceCase(value: string) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/(^\w|\s\w)/g, (match) => match.toUpperCase());
}

function normalizeBudget(value: unknown) {
  const numericValue =
    typeof value === "number"
      ? value
      : Number(String(value ?? "").replace(/[^0-9.]/g, ""));

  return Number.isFinite(numericValue) ? numericValue : NaN;
}

export function validateLeadPayload(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== "object") {
    return {
      success: false,
      errors: ["Payload must be a valid JSON object."],
    };
  }

  const raw = payload as Record<string, unknown>;
  const errors: string[] = [];

  const name = String(raw.name ?? "").trim();
  const email = String(raw.email ?? "").trim().toLowerCase();
  const company = String(raw.company ?? "").trim();
  const message = String(raw.message ?? "").trim();
  const source = String(raw.source ?? "").trim();
  const budget = normalizeBudget(raw.budget);
  const urgency = String(raw.urgency ?? "").trim().toLowerCase();
  const serviceNeeded = String(raw.serviceNeeded ?? "")
    .trim()
    .toLowerCase() as ServiceNeeded;

  const allowedUrgencies = ["low", "medium", "high", "critical"];
  const allowedServices = [
    "website",
    "automation",
    "integration",
    "analytics",
    "retainer",
  ];

  if (name.length < 2) errors.push("Name must be at least 2 characters.");
  if (!emailPattern.test(email)) errors.push("Email must be valid.");
  if (company.length < 2) errors.push("Company must be at least 2 characters.");
  if (!Number.isFinite(budget) || budget <= 0) {
    errors.push("Budget must be greater than 0.");
  }
  if (message.length < 10) errors.push("Message must be at least 10 characters.");
  if (source.length < 2) errors.push("Source is required.");
  if (!allowedUrgencies.includes(urgency)) {
    errors.push("Urgency must be low, medium, high, or critical.");
  }
  if (!allowedServices.includes(serviceNeeded)) {
    errors.push(
      "Service needed must be website, automation, integration, analytics, or retainer.",
    );
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    errors: [],
    normalized: {
      name: toSentenceCase(name),
      email,
      company: toSentenceCase(company),
      budget,
      message,
      source: toSentenceCase(source),
      urgency: urgency as LeadInput["urgency"],
      serviceNeeded,
    },
  };
}

function scoreBudget(budget: number) {
  if (budget >= 25000) return 42;
  if (budget >= 15000) return 34;
  if (budget >= 8000) return 24;
  if (budget >= 3000) return 14;
  return 7;
}

function scoreUrgency(urgency: LeadInput["urgency"]) {
  switch (urgency) {
    case "critical":
      return 34;
    case "high":
      return 25;
    case "medium":
      return 15;
    default:
      return 6;
  }
}

function scoreService(serviceNeeded: ServiceNeeded) {
  switch (serviceNeeded) {
    case "integration":
      return 24;
    case "retainer":
      return 22;
    case "automation":
      return 20;
    case "analytics":
      return 15;
    default:
      return 10;
  }
}

export function calculateLeadScore(lead: LeadInput) {
  return Math.min(
    100,
    scoreBudget(lead.budget) +
      scoreUrgency(lead.urgency) +
      scoreService(lead.serviceNeeded),
  );
}

export function determineLeadStatus(score: number): LeadStatus {
  if (score >= 80) return "Hot Lead";
  if (score >= 55) return "Warm Lead";
  return "Low Priority";
}

function shouldFail(lead: LeadInput, target: "crm" | "slack" | "email") {
  const fingerprint = `${lead.email} ${lead.company} ${lead.message}`.toLowerCase();
  if (fingerprint.includes("fail") || fingerprint.includes("offline")) return true;
  if (target === "email" && fingerprint.includes("bounce")) return true;
  return false;
}

export async function simulateIntegrations(
  lead: ProcessedLead,
  settings: IntegrationSettings,
): Promise<IntegrationResult[]> {
  const results: IntegrationResult[] = [];

  await wait(200);

  if (!settings.crmEnabled) {
    results.push({
      integration: "crm",
      enabled: false,
      success: true,
      response: "CRM sync skipped because integration is turned off.",
    });
  } else if (shouldFail(lead, "crm") || settings.crmEndpoint.includes("fail")) {
    results.push({
      integration: "crm",
      enabled: true,
      success: false,
      response: "CRM sync request rejected.",
      errorMessage: "Mock CRM endpoint returned a 503 temporary outage.",
    });
  } else {
    results.push({
      integration: "crm",
      enabled: true,
      success: true,
      response: `Request synced to CRM pipeline at ${settings.crmEndpoint}.`,
    });
  }

  await wait(150);

  for (const target of ["slack", "email"] as const) {
    const enabled =
      target === "slack" ? settings.slackEnabled : settings.emailEnabled;
    const destination =
      target === "slack" ? settings.slackWebhookUrl : settings.notificationEmail;

    if (!enabled) {
      results.push({
        integration: target,
        enabled: false,
        success: true,
        response: `${target === "slack" ? "Slack" : "Email"} notification skipped because integration is turned off.`,
      });
      continue;
    }

    if (shouldFail(lead, target) || destination.includes("fail")) {
      results.push({
        integration: target,
        enabled: true,
        success: false,
        response: `${target === "slack" ? "Slack" : "Email"} notification failed.`,
        errorMessage: `Mock ${target} provider rejected the notification payload.`,
      });
      continue;
    }

    results.push({
      integration: target,
      enabled: true,
      success: true,
      response: `${target === "slack" ? "Slack" : "Email"} notification delivered to ${destination}.`,
    });
  }

  return results;
}

export function buildProcessedLead(lead: LeadInput): ProcessedLead {
  const score = calculateLeadScore(lead);
  return {
    ...lead,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    score,
    status: determineLeadStatus(score),
    crmSyncStatus: "skipped",
    notificationStatus: "skipped",
  };
}
