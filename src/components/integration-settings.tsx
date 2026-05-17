"use client";

import { useEffect, useState } from "react";
import { PlugZap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Field, Input } from "@/components/ui/field";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { ToggleSwitch } from "@/components/ui/switch";
import type { IntegrationSettings } from "@/types";

const localStorageKey = "flowbridge-intake-settings";

export function IntegrationSettingsView() {
  const [settings, setSettings] = useState<IntegrationSettings | null>(null);
  const [savedMessage, setSavedMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadSettings() {
    setError(null);

    try {
      const response = await fetch("/api/settings", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Settings request failed.");
      }

      const data = (await response.json()) as IntegrationSettings;
      const stored =
        typeof window !== "undefined"
          ? window.localStorage.getItem(localStorageKey)
          : null;
      const merged = stored
        ? ({ ...data, ...JSON.parse(stored) } as IntegrationSettings)
        : data;

      setSettings(merged);
    } catch {
      setError("The connector settings could not be loaded. Try again in a moment.");
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadSettings();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  async function handleSave() {
    if (!settings) return;

    setIsSaving(true);
    setSavedMessage("");
    setError(null);

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        throw new Error("Settings save failed.");
      }

      const saved = (await response.json()) as IntegrationSettings;
      setSettings(saved);
      window.localStorage.setItem(localStorageKey, JSON.stringify(saved));
      setSavedMessage("Connector settings saved for this local session.");
    } catch {
      setError("The connector settings could not be saved. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!settings) {
    if (error) {
      return (
        <ErrorState
          title="Connectors unavailable"
          description={error}
          retry={() => void loadSettings()}
        />
      );
    }

    return (
      <Card className="space-y-4">
        <LoadingSkeleton className="h-6 w-40" />
        <LoadingSkeleton className="h-12 w-full" />
        <LoadingSkeleton className="h-12 w-full" />
        <LoadingSkeleton className="h-12 w-full" />
        <LoadingSkeleton className="h-36 w-full" />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
              Connector settings
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">
              Choose where validated intake requests should go
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Route new requests into the right pipeline, Slack channel, or shared inbox.
            </p>
          </div>
          <Badge variant="info">Local session</Badge>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <Card className="space-y-5">
          <Field label="CRM endpoint">
            <Input
              value={settings.crmEndpoint}
              onChange={(event) =>
                setSettings({ ...settings, crmEndpoint: event.target.value })
              }
            />
          </Field>

          <Field label="Slack webhook URL">
            <Input
              value={settings.slackWebhookUrl}
              onChange={(event) =>
                setSettings({ ...settings, slackWebhookUrl: event.target.value })
              }
            />
          </Field>

          <Field label="Notification inbox">
            <Input
              type="email"
              value={settings.notificationEmail}
              onChange={(event) =>
                setSettings({ ...settings, notificationEmail: event.target.value })
              }
            />
          </Field>

          <div className="grid gap-4 rounded-[24px] bg-slate-50 p-4 sm:grid-cols-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--color-ink)]">CRM sync</p>
                <p className="text-sm text-slate-500">Create a structured record</p>
              </div>
              <ToggleSwitch
                checked={settings.crmEnabled}
                onChange={(checked) =>
                  setSettings({ ...settings, crmEnabled: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--color-ink)]">Slack</p>
                <p className="text-sm text-slate-500">Notify the team</p>
              </div>
              <ToggleSwitch
                checked={settings.slackEnabled}
                onChange={(checked) =>
                  setSettings({ ...settings, slackEnabled: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--color-ink)]">Email</p>
                <p className="text-sm text-slate-500">Shared inbox alerts</p>
              </div>
              <ToggleSwitch
                checked={settings.emailEnabled}
                onChange={(checked) =>
                  setSettings({ ...settings, emailEnabled: checked })
                }
              />
            </div>
          </div>

          <Button type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save settings"}
          </Button>

          {savedMessage ? (
            <p className="text-sm font-medium text-emerald-700">{savedMessage}</p>
          ) : null}
          {error ? <p className="text-sm font-medium text-rose-700">{error}</p> : null}
        </Card>

        <Card className="bg-[linear-gradient(160deg,#fef3c7_0%,#ffffff_45%,#fff7ed_100%)]">
          <div className="inline-flex rounded-2xl bg-amber-100 p-3 text-amber-700">
            <PlugZap className="h-5 w-5" />
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            Practical handoff
          </p>
          <h4 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">
            A practical setup page for a real client project
          </h4>
          <div className="mt-5 space-y-3 text-sm leading-6 text-slate-700">
            <p>CRM sync can later point to HubSpot, Pipedrive, Airtable, Google Sheets, or a custom API.</p>
            <p>Slack notifications help a delivery or account team react without living inside the dashboard all day.</p>
            <p>Email alerts are still useful for founder-led sales, assistants, or shared inbox workflows.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
