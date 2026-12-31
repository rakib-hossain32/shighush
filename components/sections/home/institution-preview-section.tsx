import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building2, Landmark, MapPin, Stethoscope, Shield, Users, Zap } from "lucide-react";
import { getInstitutions } from "@/services";
import type { Institution } from "@/services/_shared/types";
import { toBnDigits } from "@/lib/format";
import { INSTITUTION_CATEGORY_META } from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { cn } from "@/lib/utils";
import { CardIconTile, CtaLink, HomeEmptyState, HomeSection, MutedChip, SectionHeading, homeCardClassName } from "./home-shared";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  ভূমি: Landmark,
  স্বাস্থ্য: Stethoscope,
  আইন: Shield,
  বিদ্যুৎ: Zap,
  default: Building2,
};

function getIcon(category: string) {
  const key = Object.keys(iconMap).find((k) => category?.includes(k));
  return key ? iconMap[key] : iconMap.default;
}

export async function InstitutionPreviewSection() {
  let institutions: Institution[] = [];
  let totalCount: number | null = null;
  let loadFailed = false;

  try {
    const response = await getInstitutions({
      limit: 4,
    });
    institutions = response.data || [];
    totalCount = response.meta?.total ?? institutions.length;
    // Surface institutions with published reports first when the backend
    // sends metrics; without metrics keep registry order and show no
    // invented counts.
    institutions = [...institutions].sort(
      (a, b) => (b.metrics?.totalReports ?? -1) - (a.metrics?.totalReports ?? -1),
    );
  } catch (error) {
    loadFailed = true;
    console.error("Failed to fetch institutions:", error);
  }

  return (
    <HomeSection tone="card" spacing="large">
      <SectionContainer>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          {/* Left Column: Context & Direct CTA */}
          <div>
            <SectionHeading
              icon={Building2}
              eyebrow={`০৭ — জবাবদিহিতার রেকর্ড${totalCount !== null ? ` / তালিকায় ${toBnDigits(totalCount)}টি দপ্তর` : ""}`}
              title={
                <>
                  প্রতিষ্ঠান ধরে<br className="hidden sm:inline" />
                  চিত্র দেখুন।
                </>
              }
              description="শিবচরের ভূমি অফিস, হাসপাতাল, থানা কিংবা বিদ্যুৎ সরবরাহ—প্রতিটি দপ্তরের প্রোফাইলে ওই দপ্তর নিয়ে প্রকাশিত নথি দেখা যায়। তালিকায় থাকা মানেই ওই দপ্তরের বিরুদ্ধে রিপোর্ট আছে, এমন নয়।"
            />

            <div className="mt-8">
              <CtaLink href="/institutions" className="text-sm">
                <span>সম্পূর্ণ প্রতিষ্ঠান সূচি দেখুন</span>
                <ArrowUpRight className="size-4 transition-transform group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" />
              </CtaLink>
            </div>
          </div>

          {/* Right Column: 2x2 Institutions Grid */}
          <div>
            {institutions.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5 min-[480px]:gap-3.5 sm:gap-4">
                {institutions.map((inst) => {
                  const Icon = getIcon(String(inst.category || ""));

                  return (
                    <Link
                      key={inst.id}
                      href={`/institutions/${inst.slug}`}
                      className={cn(
                        homeCardClassName,
                        "bg-background p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[400px]:p-4 sm:p-5",
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <CardIconTile icon={Icon} className="bg-muted/40" />
                          <MutedChip>
                            {INSTITUTION_CATEGORY_META[inst.category]?.label || "সেবা"}
                          </MutedChip>
                        </div>

                        <h3 className="mt-3 min-[400px]:mt-4 sm:mt-8 text-xs min-[400px]:text-sm sm:text-base font-bold text-foreground leading-snug transition-colors group-hover:text-primary line-clamp-2">
                          {inst.nameBn}
                        </h3>

                        <div className="mt-1 sm:mt-2 flex items-center gap-1 text-xs min-[400px]:text-[13px] sm:text-xs text-muted-foreground">
                          <MapPin className="size-3 shrink-0 text-muted-foreground/70" />
                          <span className="truncate">{areaName(inst.location?.area)}</span>
                        </div>
                      </div>

                      <div className="mt-3 min-[400px]:mt-4 sm:mt-6 flex items-center justify-between border-t border-border/70 pt-2 sm:pt-3 text-xs min-[400px]:text-[13px] sm:text-xs font-semibold text-foreground">
                        <span className="text-muted-foreground">
                          {typeof inst.metrics?.totalReports === "number"
                            ? `প্রকাশিত নথি ${toBnDigits(inst.metrics.totalReports)}টি`
                            : "রেকর্ড"}
                        </span>
                        <span className="inline-flex items-center gap-0.5 group-hover:text-primary">
                          দেখুন <ArrowRight className="size-2.5 sm:size-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <HomeEmptyState
                className="flex h-64 flex-col items-center justify-center"
                role={loadFailed ? "alert" : undefined}
                title={
                  loadFailed
                    ? "প্রতিষ্ঠানের তথ্য এখন লোড করা যাচ্ছে না"
                    : "এখনো কোনো প্রতিষ্ঠান তালিকায় নেই"
                }
                message={
                  loadFailed
                    ? "সার্ভারের সঙ্গে সংযোগ করা যায়নি। কিছুক্ষণ পরে আবার দেখুন।"
                    : "রিপোর্ট প্রকাশিত হলেই প্রতিষ্ঠানভিত্তিক রেকর্ড এখানে দেখা যাবে।"
                }
              />
            )}
          </div>
        </div>

        {/* People registry entry — names appear only where the disclosure
            threshold is met; the strip makes no claim about any person. */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border border-dashed border-border bg-background p-4 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center border border-border bg-muted/40 text-primary">
              <Users aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-foreground sm:text-base">
                ব্যক্তি রেকর্ড
              </h3>
              <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                প্রকাশের শর্ত পূরণ হলেই কেবল কোনো ব্যক্তির নামসহ রেকর্ড
                দেখানো হয়; শর্ত পূরণ না হলে নাম গোপন থাকে।
              </p>
            </div>
          </div>
          <CtaLink href="/people" size="default" variant="outline" className="text-xs sm:text-sm">
            ব্যক্তি রেকর্ড দেখুন
          </CtaLink>
        </div>
      </SectionContainer>
    </HomeSection>
  );
}
