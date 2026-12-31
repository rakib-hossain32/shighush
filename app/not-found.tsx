import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileSearch, Home } from "lucide-react";

export const metadata: Metadata = {
  title: "পাতাটি পাওয়া যায়নি",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center px-4 py-16 sm:px-6">
      <div className="w-full border-2 border-foreground bg-card p-6 shadow-hard-lg sm:p-10">
        <span className="stamp inline-flex items-center gap-2 px-3 py-1 text-xs font-black tracking-wider text-primary">
          <FileSearch className="size-4" />
          ৪০৪ — নথি অনুপস্থিত
        </span>
        <h1 className="mt-6 font-heading text-3xl font-black leading-tight sm:text-4xl">
          এই পাতাটি পাওয়া যায়নি
        </h1>
        <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
          লিংকটি ভুল হতে পারে, অথবা নথিটি সরিয়ে নেওয়া হয়েছে কিংবা এখনো প্রকাশিত
          হয়নি। ঠিকানা আবার যাচাই করুন, অথবা নিচের পাতাগুলো থেকে খুঁজুন।
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            className="inline-flex min-h-11 items-center gap-2 border-2 border-foreground bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-hard-sm transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
            href="/"
          >
            <Home className="size-4" />
            হোমপেজে যান
          </Link>
          <Link
            className="inline-flex min-h-11 items-center gap-2 border-2 border-foreground bg-background px-4 py-2 text-sm font-bold shadow-hard-sm transition hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-muted hover:shadow-none"
            href="/reports"
          >
            প্রকাশিত নথি দেখুন
            <ArrowRight className="size-4" />
          </Link>
          <Link
            className="inline-flex min-h-11 items-center gap-2 border-2 border-foreground bg-background px-4 py-2 text-sm font-bold shadow-hard-sm transition hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-muted hover:shadow-none"
            href="/track"
          >
            কেস ট্র্যাক করুন
          </Link>
        </div>
      </div>
    </main>
  );
}
