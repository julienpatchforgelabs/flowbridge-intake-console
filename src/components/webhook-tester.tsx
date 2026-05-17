"use client";

import { useState } from "react";
import { Braces, SendHorizonal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/field";

const payloadPresets = {
  "High-priority request": {
    name: "Romy Peters",
    email: "romy@atelierdock.be",
    company: "Atelier Dock",
    budget: 24000,
    message:
      "We need quote requests validated, enriched, pushed into our pipeline, and posted into Slack for the operations coordinator.",
    source: "Campaign Landing Page",
    urgency: "critical",
    serviceNeeded: "integration",
  },
  "Normal request": {
    name: "Daan Wouters",
    email: "daan@northlineadvisory.eu",
    company: "Northline Advisory",
    budget: 8200,
    message:
      "Looking for a practical intake process that routes requests to our pipeline and notifies the team by email.",
    source: "Partner Referral",
    urgency: "medium",
    serviceNeeded: "automation",
  },
  "Invalid request": {
    name: "A",
    email: "not-an-email",
    company: "",
    budget: 0,
    message: "short",
    source: "",
    urgency: "rush",
    serviceNeeded: "everything",
  },
};

export function WebhookTester() {
  const [payload, setPayload] = useState(
    JSON.stringify(payloadPresets["High-priority request"], null, 2),
  );
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);

  async function sendPayload() {
    setIsSending(true);
    setStatus(null);

    try {
      const parsed = JSON.parse(payload);
      const result = await fetch("/api/webhook/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await result.json();
      setStatus(result.status);
      setResponse(JSON.stringify(data, null, 2));
    } catch (error) {
      setStatus(400);
      setResponse(
        JSON.stringify(
          {
            success: false,
            message: "Payload could not be parsed as valid JSON.",
            error: error instanceof Error ? error.message : "Unknown error",
          },
          null,
          2,
        ),
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
              Payload Lab
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">
              Send intake payloads into the webhook endpoint
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Useful for testing validation rules, connector failures, and the shape of the webhook response without touching real external tools.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(payloadPresets).map(([label, presetPayload]) => (
              <Button
                key={label}
                type="button"
                variant="secondary"
                onClick={() => setPayload(JSON.stringify(presetPayload, null, 2))}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                <Braces className="h-5 w-5" />
              </div>
              <h4 className="text-lg font-semibold text-[var(--color-ink)]">
                Request payload
              </h4>
            </div>
            <Badge variant="neutral">POST /api/webhook/lead</Badge>
          </div>
          <Textarea
            className="mt-4 min-h-[480px] font-mono text-xs"
            value={payload}
            onChange={(event) => setPayload(event.target.value)}
          />
          <Button className="mt-4" type="button" onClick={sendPayload} disabled={isSending}>
            <SendHorizonal className="mr-2 h-4 w-4" />
            {isSending ? "Sending payload..." : "Send request"}
          </Button>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-semibold text-[var(--color-ink)]">Response</h4>
            {status ? (
              <Badge
                variant={
                  status >= 200 && status < 300
                    ? status === 207
                      ? "warning"
                      : "success"
                    : "danger"
                }
              >
                HTTP {status}
              </Badge>
            ) : null}
          </div>
          <div className="mt-4 min-h-[530px] rounded-[24px] bg-stone-950 p-4">
            <pre className="overflow-x-auto whitespace-pre-wrap text-xs leading-6 text-stone-100">
              {response || "Send a payload to inspect the structured response from the workflow endpoint."}
            </pre>
          </div>
        </Card>
      </div>
    </div>
  );
}
