import { Skeleton } from "@/components/ui/skeleton";

export default function TrackOrderLoading() {
  return (
    <div className="container-shell py-12" role="status" aria-live="polite">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-4 h-4 w-96 max-w-full" />
      <div className="mt-8 max-w-xl space-y-4">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-40" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
    </div>
  );
}
