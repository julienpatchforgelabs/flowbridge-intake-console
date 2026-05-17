"use client";

import { useState } from "react";
import { Sparkles, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { LeadInput, WebhookProcessResponse } from "@/types";

const initialState: LeadInput = {
  name: "",
  email: "",
  company: "",
  budget: 5000,
  message: "",
  source: "Website form",
  urgency: "medium",
  serviceNeeded: "automation",
};

export function LeadCaptureForm({
  onProcessed,
}: {
  onProcessed: () => void;
}) {
  const [form, setForm] = useState<LeadInput>(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [response, setResponse] = useState<WebhookProcessResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    setResponse(null);
    setRequestError(null);

    try {
      const result = await fetch("/api/webhook/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await result.json()) as WebhookProcessResponse;
      setResponse(data);

      if (!result.ok) {
        const nextErrors: Record<string, string> = {};
        data.errors?.forEach((message) => {
          const lowered = message.toLowerCase();
          if (lowered.includes("name")) nextErrors.name = message;
          else if (lowered.includes("email")) nextErrors.email = message;
          else if (lowered.includes("company")) nextErrors.company = message;
          else if (lowered.includes("budget")) nextErrors.budget = message;
          else if (lowered.includes("message")) nextErrors.message = message;
          else if (lowered.includes("source")) nextErrors.source = message;
          else if (lowered.includes("urgency")) nextErrors.urgency = message;
          else if (lowered.includes("service")) nextErrors.serviceNeeded = message;
        });
        setErrors(nextErrors);
      } else {
        setForm(initialState);
        onProcessed();
      }
    } catch {
      setRequestError(
        "The webhook endpoint could not be reached. Try again to continue processing the request.",
      );
    }

    setIsSubmitting(false);
  }

  return (
    <Card className="h-full border-amber-100/70">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            New Intake Request
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">
            Capture a new request and push it through the intake desk
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            The form captures the details a small agency, consultancy, or service team usually needs before routing a new request.
          </p>
        </div>
        <Badge variant="info">
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          Intake desk
        </Badge>
      </div>

      <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <Field label="Contact name" error={errors.name}>
          <Input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Lotte Vermeulen"
          />
        </Field>

        <Field label="Work email" error={errors.email}>
          <Input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="lotte@harborstudio.be"
          />
        </Field>

        <Field label="Company" error={errors.company}>
          <Input
            value={form.company}
            onChange={(event) => setForm({ ...form, company: event.target.value })}
            placeholder="Harbor Studio"
          />
        </Field>

        <Field label="Expected budget" error={errors.budget}>
          <Input
            type="number"
            min={100}
            value={form.budget}
            onChange={(event) =>
              setForm({ ...form, budget: Number(event.target.value) })
            }
          />
        </Field>

        <Field label="Source" error={errors.source}>
          <Input
            value={form.source}
            onChange={(event) => setForm({ ...form, source: event.target.value })}
            placeholder="Website form"
          />
        </Field>

        <Field label="Urgency" error={errors.urgency}>
          <Select
            value={form.urgency}
            onChange={(event) =>
              setForm({
                ...form,
                urgency: event.target.value as LeadInput["urgency"],
              })
            }
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </Select>
        </Field>

        <Field label="Service requested" error={errors.serviceNeeded}>
          <Select
            value={form.serviceNeeded}
            onChange={(event) =>
              setForm({
                ...form,
                serviceNeeded: event.target.value as LeadInput["serviceNeeded"],
              })
            }
          >
            <option value="website">Website</option>
            <option value="automation">Automation</option>
            <option value="integration">Integration</option>
            <option value="analytics">Analytics</option>
            <option value="retainer">Retainer</option>
          </Select>
        </Field>

        <div className="md:col-span-2">
          <Field
            label="Request details"
            error={errors.message}
            hint="Describe the workflow, integration, or internal process the client needs."
          >
            <Textarea
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              placeholder="We want incoming quote requests checked, prioritised, added to our pipeline, and shared with the account team."
            />
          </Field>
        </div>

        <div className="md:col-span-2 flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-500">
            The request is validated, scored, sent to connected destinations, and written to the event log.
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Processing request..." : "Run intake workflow"}
          </Button>
        </div>
      </form>

      {requestError ? (
        <div className="mt-6 flex items-start gap-3 rounded-[24px] border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-900">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{requestError}</p>
        </div>
      ) : null}

      {response ? (
        <div
          className={`mt-6 rounded-[24px] border px-4 py-4 text-sm ${
            response.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={response.success ? "success" : "warning"}>
              {response.success ? "Delivered" : "Attention Needed"}
            </Badge>
            <span className="font-semibold">{response.message}</span>
          </div>
          {response.lead ? (
            <p className="mt-3 leading-6">
              {response.lead.company} was scored at {response.lead.score}/100 and
              classified as <span className="font-semibold">{response.lead.status}</span>.
            </p>
          ) : null}
          {response.errors?.length ? (
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {response.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
