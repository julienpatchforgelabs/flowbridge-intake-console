"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { formatDateTime } from "@/lib/utils";
import type { AutomationLog } from "@/types";

type Filter = "all" | "success" | "failure";

export function LogsView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [logs, setLogs] = useState<AutomationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadLogs(nextFilter: Filter) {
    setIsLoading(true);
    setError(null);

    try {
      const query = nextFilter === "all" ? "" : `?status=${nextFilter}`;
      const response = await fetch(`/api/logs${query}`, { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Failed to fetch logs.");
      }

      const data = (await response.json()) as AutomationLog[];
      setLogs(data);
    } catch {
      setError("The event log could not be loaded. Try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function hydrateLogs() {
      try {
        const query = filter === "all" ? "" : `?status=${filter}`;
        const response = await fetch(`/api/logs${query}`, { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Failed to fetch logs.");
        }

        const data = (await response.json()) as AutomationLog[];
        setLogs(data);
      } catch {
        setError("The event log could not be loaded. Try again in a moment.");
      } finally {
        setIsLoading(false);
      }
    }

    void hydrateLogs();
  }, [filter]);

  const counts = useMemo(
    () => ({
      success: logs.filter((log) => log.status === "success").length,
      failure: logs.filter((log) => log.status === "failure").length,
    }),
    [logs],
  );

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
              Event Log
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">
              Review validation, delivery, and connector results
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Useful when a team wants to know whether a request reached the right
              destination or why a workflow step failed.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["all", "success", "failure"] as const).map((option) => (
              <Button
                key={option}
                type="button"
                variant={filter === option ? "primary" : "secondary"}
                onClick={() => setFilter(option)}
              >
                {option === "all" ? "All events" : option}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Badge variant="success">{counts.success} successful events</Badge>
          <Badge variant="danger">{counts.failure} failed events</Badge>
          <Badge variant="neutral">{logs.length} visible records</Badge>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <LoadingSkeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Event log unavailable"
            description={error}
            retry={() => void loadLogs(filter)}
          />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No events for this filter"
            description="Try another filter or submit a request to generate more activity."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Summary</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Response</th>
                  <th className="px-4 py-3 font-medium">Issue</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-4 text-slate-500">{formatDateTime(log.timestamp)}</td>
                    <td className="px-4 py-4 font-semibold text-[var(--color-ink)]">
                      {log.eventType}
                    </td>
                    <td className="px-4 py-4 text-slate-600">{log.payloadSummary}</td>
                    <td className="px-4 py-4">
                      <Badge variant={log.status === "success" ? "success" : "danger"}>
                        {log.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{log.response}</td>
                    <td className="px-4 py-4 text-rose-600">{log.errorMessage ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
