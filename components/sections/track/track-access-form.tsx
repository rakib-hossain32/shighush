"use client";

import Link from "next/link";
import { ArrowRight, KeyRound, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TrackTokenForm } from "./track-token-form";
import { Eyebrow, SectionCard } from "@/components/sections/shared/section-primitives";

export function TrackAccessForm() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1.2fr)]">
      {/* Main Form Vault Card (Neo-Brutalist Dossier) */}
      <SectionCard flush className="gap-0 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b-2 border-border pb-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center border-2 border-border bg-background text-primary">
              <KeyRound className="size-5" />
            </span>
            <div>
              <Eyebrow>
                PRIVATE ACCESS PORTAL
              </Eyebrow>
              <h2 className="mt-0.5 font-heading text-xl font-bold text-foreground">
                গোপন নথির বর্তমান অবস্থা দেখুন
              </h2>
            </div>
          </div>
          <span className="hidden border-2 border-success bg-success/10 px-2.5 py-1 text-xs font-bold text-success sm:inline-flex dark:text-success">
            টোকেন-সুরক্ষিত
          </span>
        </div>

        <p className="mt-3 mb-6 text-xs text-muted-foreground">
          রিপোর্ট জমা দেওয়ার পর প্রাপ্ত Case ID ও Secret Token দিন। কোনো লগইন
          বা ব্যক্তিগত অ্যাকাউন্টের প্রয়োজন নেই।
        </p>

        <TrackTokenForm />
      </SectionCard>

      {/* Security Aside Banner */}
      <div className="space-y-4">
        <SectionCard flush className="gap-0 p-5">
          <div className="flex items-center gap-2 text-primary border-b-2 border-border pb-3">
            <LockKeyhole className="size-4.5" />
            <Eyebrow>SECURITY ADVISORY</Eyebrow>
          </div>
          <h3 className="text-base font-bold font-heading text-foreground mt-3">
            Secret Token হারালে কী হবে?
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed mt-2">
            নাগরিকের সর্বোচ্চ গোপনীয়তা রক্ষার স্বার্থে আমাদের সার্ভারে কোনো ফোন
            নম্বর বা ইমেইল লিঙ্ক করা থাকে না। ফলে এই টোকেনটি কোনো পাসওয়ার্ড
            রিসেটের মাধ্যমে উদ্ধার করা সম্ভব নয়।
          </p>
          <div className="mt-3.5 border-2 border-border bg-background p-3 space-y-1 text-xs">
            <span className="font-bold block text-[13px] text-primary ">
              পরামর্শ:
            </span>
            <p className="text-muted-foreground text-xs leading-relaxed">
              রিপোর্ট জমা দেওয়ার পরপরই প্রাপ্ত Case ID এবং Secret Token একটি
              ব্যক্তিগত নোটপ্যাডে বা নিরাপদ স্থানে সংরক্ষণ করুন।
            </p>
          </div>
        </SectionCard>

        <SectionCard flush className="gap-2 p-5">
          <span className="font-bold text-sm text-foreground block font-heading">
            নতুন কোনো অভিযোগ জমা দিতে চান?
          </span>
          <p className="text-xs text-muted-foreground leading-relaxed">
            আপনার কাছে শিবচরের কোনো সরকারি বা আধা-সরকারি সেবায় অনিয়মের তথ্য বা
            প্রমাণ থাকলে সম্পূর্ণ নিরাপদে জমা দিন।
          </p>
          <div className="pt-2">
            <Button asChild className="w-full" variant="outline">
              <Link href="/report/new">
                <span>নতুন অভিযোগ শুরু করুন</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
