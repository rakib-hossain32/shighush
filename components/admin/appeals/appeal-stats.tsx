import { Clock, FileText, ScanSearch, ShieldAlert } from "lucide-react";
import { formatBnNumber } from "@/lib/format";

export type AppealCounts = {
  total: number | null;
  received: number | null;
  inReview: number | null;
  urgentPrivacy: number | null;
};

/**
 * True totals from `limit:1` meta queries — never counts over the
 * current page (which understated urgent privacy appeals past 50).
 * null renders "—" (unknown), not 0.
 */
export function AppealStats({ counts }: { counts: AppealCounts }) {
  const metrics = [
    { label: "মোট আপিল", value: counts.total, icon: FileText },
    { label: "নতুন আবেদন", value: counts.received, icon: Clock },
    { label: "পর্যালোচনায়", value: counts.inReview, icon: ScanSearch },
    { label: "জরুরি গোপনীয়তা", value: counts.urgentPrivacy, icon: ShieldAlert, danger: true },
  ];
  return <div className="grid border-2 border-border bg-card shadow-hard sm:grid-cols-2 lg:grid-cols-4">
    {metrics.map(({ label, value, icon: Icon, danger }) => <div key={label} className="flex items-center justify-between gap-3 border-b border-border p-4 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
      <div><p className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><p className={danger && value !== null && value > 0 ? "mt-1 font-heading text-2xl font-black text-destructive" : "mt-1 font-heading text-2xl font-black"}>{value === null ? "—" : formatBnNumber(value)}</p></div>
      <span className={danger && value !== null && value > 0 ? "min-h-11 min-w-11 grid size-9 place-items-center border-2 border-destructive bg-destructive/10 text-destructive" : "min-h-11 min-w-11 grid size-9 place-items-center border-2 border-border bg-muted/50"}><Icon className="size-4" /></span>
    </div>)}
  </div>;
}
