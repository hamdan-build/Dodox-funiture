import { Skeleton } from "@/components/ui/skeleton";

// Group-level loading state for every /admin/(dashboard) route: the shell
// (sidebar + top bar) stays mounted, so this only skeletons the content area —
// page header, filter bar, and the data table beneath it.
export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-10 w-40 shrink-0" />
      </div>

      <div className="grid gap-3 border border-border-default bg-bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>

      <div className="border border-border-default bg-bg-card">
        <div className="flex items-center gap-4 border-b border-border-default px-4 py-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-28" />
          <Skeleton className="ml-auto h-3 w-16" />
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-border-default/60 px-4 py-3.5 last:border-b-0"
          >
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="ml-auto h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
