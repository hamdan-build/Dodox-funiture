import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutLoading() {
  return (
    <div className="container-shell py-10" role="status" aria-live="polite">
      <Skeleton className="h-8 w-56" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-52 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}
