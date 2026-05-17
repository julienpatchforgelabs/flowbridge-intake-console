"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Database, RadioTower, Users } from "lucide-react";
import { LeadCaptureForm } from "@/components/lead-capture-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { formatCurrency, formatDateTime, formatPercent, titleCase } from "@/lib/utils";
import type { DashboardData, ProcessedLead } from "@/types";

function statusVariant(status: ProcessedLead["status"]) {
  if (status === "Hot Lead") return "success";
  if (status === "Warm Lead") return "warning";
  return "neutral";
}

export function DashboardView() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });

      if (!response.ok) {
        throw new Error("Dashboard request failed.");
      }

      const nextData = (await response.json()) as DashboardData;
      setData(nextData);
    } catch {
      setError(
        "We couldn't load the operations snapshot. Refresh the page or try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <LoadingSkeleton className="h-6 w-36" />
            <LoadingSkeleton className="mt-5 h-12 w-4/5" />
            <LoadingSkeleton className="mt-4 h-5 w-full" />
            <LoadingSkeleton className="mt-10 h-[430px] w-full" />
          </Card>
          <Card>
            <LoadingSkeleton className="h-full min-h-[500px] w-full" />
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <LoadingSkeleton className="h-5 w-32" />
              <LoadingSkeleton className="mt-5 h-12 w-24" />
              <LoadingSkeleton className="mt-4 h-5 w-full" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Overview unavailable"
        description={
          error ?? "The intake automation dashboard could not be loaded."
        }
        retry={() => void loadDashboard()}
      />
    );
  }

  const metricCards = [
    {
      label: "Requests in the desk",
      value: data.metrics.totalLeadsProcessed,
      note: "Validated submissions currently visible to operations.",
    },
    {
      label: "Urgent handoffs",
      value: data.metrics.hotLeads,
      note: "Requests that should be picked up first.",
    },
    {
      label: "Average intake score",
      value: `${data.metrics.averageLeadScore}/100`,
      note: "Calculated from budget, urgency, and service fit.",
    },
    {
      label: "Workflow success rate",
      value: `${data.metrics.automationSuccessRate}%`,
      note: `${data.metrics.successfulAutomations} successful runs vs ${data.metrics.failedAutomations} failed runs.`,
    },
  ];

  return (
    <div className="space-y-4">
      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="overflow-hidden border-amber-200/70 bg-[linear-gradient(145deg,#1c1917_0%,#292524_45%,#b45309_170%)] text-white">
          <Badge className="bg-white/15 text-white" variant="info">
            Internal workspace
          </Badge>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            A calmer way to run incoming client requests when the team is busy.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-amber-50/90 sm:text-base">
            Flowbridge is built like a small operations desk: website inquiries come in, the system checks the payload, assigns priority, pushes the request into downstream tools, and keeps a clear record of what happened.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-100/80">Success rate</p>
              <p className="mt-2 text-3xl font-semibold">
                {formatPercent(data.metrics.automationSuccessRate)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-100/80">Requests handled</p>
              <p className="mt-2 text-3xl font-semibold">{data.metrics.totalLeadsProcessed}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-100/80">Priority queue</p>
              <p className="mt-2 text-3xl font-semibold">{data.metrics.hotLeads}</p>
            </div>
          </div>
        </Card>

        <Card className="grid gap-4 border-amber-100/70 bg-[linear-gradient(180deg,rgba(251,191,36,0.10)_0%,rgba(255,255,255,0.95)_100%)]">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
              <RadioTower className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">Business value</p>
              <p className="text-sm text-slate-500">
                Built to replace scattered intake handling with one visible queue.
              </p>
            </div>
          </div>

          <div className="grid gap-3">
            {[
              "The request is checked before it lands in someone else's inbox, so bad submissions fail early.",
              "Connector failures stay visible instead of getting lost between Slack, email, and browser tabs.",
              "The same flow can later point to HubSpot, Pipedrive, Airtable, Google Sheets, or a custom back office.",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-amber-100/60 bg-white/85 p-4 text-sm leading-6 text-slate-600"
              >
                {item}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
        <LeadCaptureForm onProcessed={loadDashboard} />

        <Card className="overflow-hidden border-stone-200/70 bg-[linear-gradient(155deg,#292524_0%,#44403c_44%,#ca8a04_170%)] text-white">
          <Badge className="bg-white/15 text-white" variant="info">
            Workflow map
          </Badge>
          <h3 className="mt-4 text-3xl font-semibold">
            One inquiry turns into a short, traceable chain of ops actions.
          </h3>
          <p className="mt-4 text-sm leading-7 text-stone-100/85">
            The goal is practical process design: make the request usable, pass it into the right tools, alert the right people, and keep proof of the handoff.
          </p>

          <div className="mt-8 grid gap-3">
            {[
              "Capture a request from a webform, campaign page, or manual entry.",
              "Validate the payload so incomplete inquiries do not clog the queue.",
              "Score the request to separate urgent work from general follow-up.",
              "Simulate CRM sync, Slack delivery, and shared-inbox alerts in one run.",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-stone-50"
              >
                {item}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric) => (
          <Card key={metric.label} className="border-stone-100/80">
            <p className="text-sm font-medium text-slate-500">{metric.label}</p>
            <p className="mt-4 text-4xl font-semibold text-[var(--color-ink)]">
              {metric.value}
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{metric.note}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">Connector health</p>
              <p className="text-sm text-slate-500">Shared destinations used by the intake desk</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {[
              { label: "CRM sync", enabled: data.settings.crmEnabled },
              { label: "Slack alerts", enabled: data.settings.slackEnabled },
              { label: "Email alerts", enabled: data.settings.emailEnabled },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <span className="text-sm font-medium text-slate-700">{item.label}</span>
                <Badge variant={item.enabled ? "success" : "neutral"}>
                  {item.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-sky-100 p-3 text-sky-700">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">Request sources</p>
              <p className="text-sm text-slate-500">Where the queue is being fed from</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {data.topSources.length ? (
              data.topSources.map((source) => (
                <div
                  key={source.source}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <span className="text-sm font-medium text-slate-700">{source.source}</span>
                  <Badge variant="neutral">{source.count}</Badge>
                </div>
              ))
            ) : (
              <EmptyState
                icon={Users}
                title="No source data yet"
                description="Source trends will show up here as soon as requests are added."
              />
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-violet-100 p-3 text-violet-700">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">Service mix</p>
              <p className="text-sm text-slate-500">What teams are asking for most often</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {data.serviceMix.map((item) => (
              <div
                key={item.service}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-700">
                    {titleCase(item.service)}
                  </span>
                  <Badge variant="info">{item.count}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
                Recent Requests
              </p>
              <h3 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">
                Latest requests waiting in the desk
              </h3>
            </div>
            <Badge variant="neutral">{data.recentLeads.length} visible</Badge>
          </div>

          {data.recentLeads.length ? (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr className="border-b border-slate-200">
                    <th className="pb-3 pr-4 font-medium">Request</th>
                    <th className="pb-3 pr-4 font-medium">Service</th>
                    <th className="pb-3 pr-4 font-medium">Budget</th>
                    <th className="pb-3 pr-4 font-medium">Score</th>
                    <th className="pb-3 font-medium">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLeads.map((lead) => (
                    <tr key={lead.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-4 pr-4">
                        <div className="font-semibold text-[var(--color-ink)]">{lead.company}</div>
                        <div className="text-slate-500">{lead.name}</div>
                      </td>
                      <td className="py-4 pr-4 capitalize text-slate-600">
                        {lead.serviceNeeded}
                      </td>
                      <td className="py-4 pr-4 text-slate-600">
                        {formatCurrency(lead.budget)}
                      </td>
                      <td className="py-4 pr-4 font-semibold text-[var(--color-ink)]">
                        {lead.score}
                      </td>
                      <td className="py-4">
                        <Badge variant={statusVariant(lead.status)}>{lead.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                icon={Users}
                title="No requests yet"
                description="Submit the intake form to generate realistic workflow activity."
              />
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
                Event Stream
              </p>
              <h3 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">
                Validation, delivery, and handoff results
              </h3>
            </div>
            <Badge variant="neutral">Latest 8</Badge>
          </div>

          {data.recentLogs.length ? (
            <div className="mt-6 space-y-4">
              {data.recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--color-ink)]">{log.eventType}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatDateTime(log.timestamp)}
                      </p>
                    </div>
                    <Badge variant={log.status === "success" ? "success" : "danger"}>
                      {log.status}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{log.payloadSummary}</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">{log.response}</p>
                  {log.errorMessage ? (
                    <p className="mt-2 text-sm text-rose-600">{log.errorMessage}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                icon={Database}
                title="No workflow activity yet"
                description="The event stream updates when requests are accepted, delivered, or rejected."
                action={
                  <Link href="/webhook-tester" className="text-sm font-semibold text-amber-700">
                    Open the payload lab
                  </Link>
                }
              />
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
