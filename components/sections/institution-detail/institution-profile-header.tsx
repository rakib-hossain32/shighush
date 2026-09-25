import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Files,
  MapPin,
  Plus,
  ShieldAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { areaName, DISTRICT_BN } from "@/lib/domain/geo";
import { organizationKindLabel } from "@/lib/domain/institution-groups";
import type { Institution } from "@/services/_shared/types";

export function InstitutionProfileHeader({
  institution,
}: {
  institution: Institution;
}) {
  const reportedName = institution.source === "reported_name";

  return (
    <Card className="rounded-none border-2 border-foreground bg-card p-0 shadow-[3px_3px_0_var(--foreground)] ring-0">
      {/* Top Banner Bar: Dossier Tag & Status */}
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b-2 border-foreground bg-muted/40 p-3 sm:px-5 sm:py-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            variant="outline"
            className="rounded-none border-2 border-foreground bg-background px-2.5 py-0.5 text-xs font-black tracking-wider text-foreground shadow-[1px_1px_0_var(--foreground)]"
          >
            <Building2 className="size-3 text-primary mr-1" />
            <span>{organizationKindLabel(institution.organizationKind)}</span>
          </Badge>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
            <span>আইডি: {institution.slug}</span>
          </span>
        </div>

        <div>
          {reportedName ? (
            <Badge
              variant="secondary"
              className="rounded-none border border-amber-600 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:text-amber-300"
            >
              <ShieldAlert className="size-3 shrink-0 mr-1 text-amber-700 dark:text-amber-400" />
              <span>রিপোর্টে দেওয়া নাম (যাচাইাধীন)</span>
            </Badge>
          ) : (
            <Badge
              variant="default"
              className="rounded-none border border-foreground bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground shadow-[1px_1px_0_var(--foreground)]"
            >
              <CheckCircle2 className="size-3 shrink-0 mr-1" />
              <span>যাচাইকৃত রেজিস্ট্রি প্রতিষ্ঠান</span>
            </Badge>
          )}
        </div>
      </CardHeader>

      {/* Main Content Area */}
      <CardContent className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="flex items-start gap-4">
          <div className="grid size-14 shrink-0 place-items-center border-2 border-foreground bg-primary text-foreground shadow-[2px_2px_0_var(--foreground)]">
            <Building2 className="size-7" />
          </div>

          <div className="min-w-0 flex-1">
            <CardTitle className="font-heading text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-foreground leading-snug">
              {institution.nameBn}
            </CardTitle>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-bold text-foreground">
                <MapPin className="size-3.5 text-primary" />
                <span>{areaName(institution.location.area)}</span>
              </span>
              <span>·</span>
              <span>{DISTRICT_BN}</span>
              {institution.serviceArea && (
                <>
                  <span>·</span>
                  <span className="border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium">
                    এখতিয়ার: {institution.serviceArea}
                  </span>
                </>
              )}
            </div>

            {reportedName && (
              <p className="mt-2 border-l-2 border-amber-600 bg-amber-500/10 pl-2.5 py-1 text-xs text-amber-900 dark:text-amber-300">
                এই নামটি নাগরিক রিপোর্টে সরাসরি দাখিলকৃত; সেন্ট্রাল রেজিস্ট্রি দপ্তরের সঙ্গে
                ম্যাপিং চূড়ান্ত হলে রেকর্ড হালনাগাদ হবে।
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-end lg:justify-center">
          <Button
            asChild
            className="rounded-none border-2 border-foreground bg-primary px-4 py-2.5 text-xs sm:text-sm font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer whitespace-nowrap"
          >
            <Link href="/report/new">
              <Plus className="size-4" />
              <span>এই প্রতিষ্ঠানে অভিযোগ লিখুন</span>
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="rounded-none border-2 border-foreground bg-background px-4 py-2.5 text-xs sm:text-sm font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer whitespace-nowrap"
          >
            <Link href={`/reports?institution=${encodeURIComponent(institution.slug)}`}>
              <Files className="size-4 text-primary" />
              <span>নথিভুক্ত সব রিপোর্ট ({institution.metrics?.totalReports ?? 0})</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
