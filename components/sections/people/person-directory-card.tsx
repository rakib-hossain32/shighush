import Link from "next/link";
import { ArrowUpRight, FileText, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBnNumber } from "@/lib/format";
import type { PublicPerson } from "@/services";

export function PersonDirectoryCard({ person }: { person: PublicPerson }) {
  return <article className="flex min-h-48 flex-col justify-between border-2 border-border bg-card p-4 transition-colors hover:border-foreground hover:bg-muted/25 sm:p-5">
    <div>
      <div className="flex items-start justify-between gap-3"><span className="grid size-9 place-items-center border-2 border-border bg-background text-primary"><UserRound className="size-4" /></span><span className="inline-flex items-center gap-1 border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary"><ShieldCheck className="size-3" /> যাচাইকৃত রেকর্ড</span></div>
      <h2 className="mt-4 break-words font-heading text-lg font-bold">{person.fullName || "নাম প্রকাশ করা হয়নি"}</h2>
      {person.designation && <p className="mt-1 break-words text-sm text-muted-foreground">{person.designation}</p>}
      {person.institution && <p className="mt-2 text-xs text-muted-foreground">{person.institution.nameBn}</p>}
    </div>
    <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-border pt-3"><span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><FileText className="size-3.5 text-primary" />{formatBnNumber(person.reportCount)}টি প্রকাশিত রিপোর্ট</span><Button asChild variant="outline" className="h-8 rounded-none border-2 border-foreground px-3 text-xs font-bold shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"><Link href={`/people/${person.slug}`}>প্রোফাইল <ArrowUpRight /></Link></Button></div>
  </article>;
}
