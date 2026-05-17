"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Settings2, Webhook } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/logs", label: "Event Log", icon: Activity },
  { href: "/webhook-tester", label: "Payload Lab", icon: Webhook },
  { href: "/settings", label: "Connectors", icon: Settings2 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const connectorCount = 3;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_28%),linear-gradient(180deg,#fffbeb_0%,#f8fafc_40%,#fff7ed_100%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-72 shrink-0 flex-col rounded-[32px] border border-white/70 bg-white/88 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur xl:flex">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
              Intake Automation
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-[var(--color-ink)]">
              Flowbridge
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              A compact ops desk for agencies and service teams that need incoming requests cleaned up, routed, and logged without manual copy-paste.
            </p>
          </div>

          <div className="mt-6 grid gap-3 rounded-[28px] border border-amber-100 bg-amber-50/70 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Connectors live</span>
              <span className="font-semibold text-[var(--color-ink)]">{connectorCount}/3</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Use case</span>
              <span className="font-semibold text-[var(--color-ink)]">Client intake desk</span>
            </div>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-2">
            {navigation.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm font-medium transition",
                    active
                      ? "bg-[var(--color-ink)] text-white shadow-lg"
                      : "text-slate-600 hover:bg-slate-100 hover:text-[var(--color-ink)]",
                  )}
                >
                  <span className="mr-3 inline-flex align-middle">
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="rounded-[24px] bg-[var(--color-panel)] p-4 text-sm text-slate-700">
            <p className="font-semibold text-[var(--color-ink)]">Business value</p>
            <p className="mt-2 leading-6">
              Instead of forwarding quote requests by email and updating tools by hand, the team gets one visible flow with validation, routing, and an audit trail.
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <header className="rounded-[28px] border border-white/70 bg-white/90 px-5 py-4 shadow-[0_18px_60px_rgba(15,23,42,0.06)] backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
                  Operations Workspace
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">
                  Intake routing, webhook delivery, and handoff visibility
                </h2>
              </div>

              <div className="flex gap-2 overflow-x-auto xl:hidden">
                {navigation.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "inline-flex items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium",
                        active
                          ? "bg-[var(--color-ink)] text-white"
                          : "bg-slate-100 text-slate-600",
                      )}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
