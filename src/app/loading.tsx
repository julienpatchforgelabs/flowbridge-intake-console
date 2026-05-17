import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function RootLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
      <LoadingSkeleton className="h-28 rounded-[28px]" />
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <LoadingSkeleton className="h-[540px] rounded-[28px]" />
        <div className="space-y-4">
          <LoadingSkeleton className="h-[260px] rounded-[28px]" />
          <LoadingSkeleton className="h-[260px] rounded-[28px]" />
        </div>
      </div>
    </main>
  );
}
