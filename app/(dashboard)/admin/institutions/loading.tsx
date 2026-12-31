export default function Loading() {
  return (
    <div aria-busy="true" className="space-y-4">
      <div className="h-8 w-56 animate-pulse bg-muted" />
      <p className="text-sm text-muted-foreground">তথ্য লোড হচ্ছে…</p>
      <div className="space-y-3">
        {[0, 1, 2].map((row) => (
          <div className="h-16 animate-pulse border border-border bg-muted/50" key={row} />
        ))}
      </div>
    </div>
  );
}
