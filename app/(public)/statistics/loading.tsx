import { Skeleton } from "@/components/ui/skeleton";

export default function StatisticsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="পরিসংখ্যান লোড হচ্ছে"
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      role="status"
    >
      <p className="text-xs font-bold text-muted-foreground">
        প্রকাশিত রিপোর্টের পরিসংখ্যান লোড হচ্ছে…
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton className="h-36 w-full" key={index} />
        ))}
      </div>
      <Skeleton className="mt-6 h-72 w-full" />
      <Skeleton className="mt-6 h-72 w-full" />
    </div>
  );
}
