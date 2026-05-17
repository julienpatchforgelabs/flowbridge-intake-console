"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function ErrorState({
  title,
  description,
  retry,
}: {
  title: string;
  description: string;
  retry?: () => void;
}) {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto mb-4 inline-flex rounded-3xl bg-rose-100 p-4 text-rose-700">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="text-2xl font-semibold text-[var(--color-ink)]">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">
        {description}
      </p>
      {retry ? (
        <Button type="button" className="mt-6" onClick={retry}>
          Try again
        </Button>
      ) : null}
    </Card>
  );
}
