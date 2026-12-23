import { Skeleton } from "@/components/ui/skeleton";

export default function ConfirmationLoading() {
  return (
    <div
      className="container-shell flex min-h-[55vh] flex-col items-center justify-center py-14 text-center"
      role="status"
      aria-live="polite"
    >
      <Skeleton className="h-12 w-12 rounded-full" />
      <Skeleton className="mt-6 h-8 w-72 max-w-full" />
      <Skeleton className="mt-4 h-4 w-96 max-w-full" />
      <Skeleton className="mt-8 h-64 w-full max-w-2xl" />
    </div>
  );
}
