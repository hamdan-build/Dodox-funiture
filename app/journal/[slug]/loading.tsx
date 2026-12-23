import { Skeleton } from "@/components/ui/skeleton";

export default function ArticleLoading() {
  return (
    <div className="container-shell py-8" role="status" aria-live="polite">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-6 h-12 w-3/4 max-w-2xl" />
      <Skeleton className="mt-4 h-4 w-72" />
      <Skeleton className="mt-8 aspect-[16/9] w-full" />
      <div className="mx-auto mt-8 max-w-3xl space-y-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
    </div>
  );
}
