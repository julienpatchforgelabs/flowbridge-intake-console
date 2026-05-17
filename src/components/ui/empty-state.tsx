import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="border-dashed border-slate-200 bg-white/75 p-10 text-center">
      <div className="mx-auto mb-4 inline-flex rounded-3xl bg-sky-100 p-4 text-sky-700">
        <Icon className="h-6 w-6" />
      </div>
      <h2 className="text-2xl font-semibold text-[var(--color-ink)]">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </Card>
  );
}
