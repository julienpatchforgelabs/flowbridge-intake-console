import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6">
      <Card className="max-w-lg p-8 text-center">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Not found</p>
        <h1 className="mt-4 text-3xl font-semibold text-[var(--color-ink)]">
          That page could not be found.
        </h1>
        <p className="mt-4 leading-7 text-slate-500">
          The route doesn&apos;t exist, or the page was removed from this workspace.
        </p>
        <Link href="/" className="mt-6 inline-flex">
          <Button type="button">Return to overview</Button>
        </Link>
      </Card>
    </main>
  );
}
