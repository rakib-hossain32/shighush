import { Skeleton } from "@/components/ui/skeleton";

export default function StatisticsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="পরিসংখ্যান লোড হচ্ছে"
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      role="status"
    >
      <p className="text-xs font-bold text-muted-foreground">
        প্রকাশিত রিপোর্টের পরিসংখ্যান লোড হচ্ছে…
      </p>
      <Skeleton className="mt-5 h-24 w-full sm:h-20" />
      <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton className="h-36 w-full" key={index} />
        ))}
      </div>
      <Skeleton className="mt-5 h-64 w-full sm:h-72" />
      <Skeleton className="mt-5 h-64 w-full sm:h-72" />
    </div>
  );
}
