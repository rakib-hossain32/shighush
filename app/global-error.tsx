"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE_NAME } from "@/lib/seo";
import "./globals.css";

/**
 * Last-resort boundary: the root layout itself failed, so this must render
 * its own html/body and import the global styles itself. Controls are the
 * shared shadcn Button/Badge with no className overrides, so the error page
 * keeps the same border-2 + hard-shadow language as the rest of the site.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[global]", error);
  }, [error]);

  return (
    <html lang="bn">
      <head>
        <title>{`কিছু একটা ভুল হয়েছে | ${SITE_NAME}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body className="grid min-h-screen place-items-center bg-background px-4 py-16 font-sans text-foreground">
        <main className="w-full max-w-xl border-2 border-foreground bg-card p-6 shadow-hard-lg sm:p-10">
          <Badge variant="outline">
            <TriangleAlert aria-hidden="true" />
            সাময়িক সমস্যা
          </Badge>
          <h1 className="mt-6 font-heading text-3xl font-black leading-tight sm:text-4xl">
            কিছু একটা ভুল হয়েছে
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            দুঃখিত, পাতাটি লোড করা যায়নি। আবার চেষ্টা করুন — সমস্যা থেকে গেলে
            কিছুক্ষণ পরে ফিরে আসুন।
          </p>
          {error.digest ? (
            <p className="mt-4 border-2 border-foreground bg-muted px-3 py-2 text-xs text-muted-foreground">
              ত্রুটি কোড: <span className="font-mono">{error.digest}</span>
            </p>
          ) : null}
          <div className="mt-7 flex flex-wrap gap-3">
            <Button onClick={retry} type="button">
              <RotateCcw aria-hidden="true" />
              আবার চেষ্টা করুন
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                <Home aria-hidden="true" />
                হোমপেজে যান
              </Link>
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
