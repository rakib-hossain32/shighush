import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Shared route loading skeleton (list or detail) with a Bengali status. */
export function PageLoading({
  variant = "list",
  className,
}: {
  variant?: "list" | "detail";
  className?: string;
}) {
  return (
    <div
      aria-busy="true"
      className={cn("mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8", className)}
    >
      <p className="sr-only" role="status">
        পাতাটি লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন…
      </p>
      <div className="mb-8 flex flex-col gap-3">
        <Skeleton className="h-10 w-2/3 max-w-md" />
        <Skeleton className="h-5 w-full max-w-2xl" />
      </div>
      {variant === "list" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton className="h-44 w-full" key={index} />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      )}
    </div>
  );
}
