import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileSearch, Home, Map, SearchCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "পাতাটি পাওয়া যায়নি",
  description:
    "আপনি যে পাতাটি খুঁজছেন সেটি পাওয়া যায়নি। হোমপেজ, প্রকাশিত নথি বা মানচিত্র থেকে আবার খুঁজুন।",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center px-4 py-16 sm:px-6">
      <Card className="w-full p-6 shadow-hard-lg sm:p-10">
        <Badge variant="outline">
          <FileSearch aria-hidden="true" />
          ৪০৪ — নথি অনুপস্থিত
        </Badge>
        <h1 className="mt-6 font-heading text-3xl font-black leading-tight sm:text-4xl">
          এই পাতাটি পাওয়া যায়নি
        </h1>
        <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
          লিংকটি ভুল হতে পারে, অথবা নথিটি সরিয়ে নেওয়া হয়েছে কিংবা এখনো
          প্রকাশিত হয়নি। ঠিকানা আবার যাচাই করুন, অথবা নিচের পাতাগুলো থেকে
          খুঁজুন।
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">
              <Home aria-hidden="true" />
              হোমপেজে যান
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/reports">
              প্রকাশিত নথি দেখুন
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/map">
              <Map aria-hidden="true" />
              মানচিত্র দেখুন
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/track">
              <SearchCheck aria-hidden="true" />
              কেস ট্র্যাক করুন
            </Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
