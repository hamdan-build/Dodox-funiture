import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container-shell space-y-6 py-12">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="h-12 w-2/3 max-w-xl" />
      <Skeleton className="h-[360px] w-full" />
    </div>
  );
}
