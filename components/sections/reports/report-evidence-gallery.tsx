import {
  ExternalLink,
  FileAudio,
  FileCheck2,
  FileImage,
  FileQuestion,
  FileText,
  Play,
  ShieldCheck,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription } from "@/components/ui/card";
import { EVIDENCE_TYPE_META } from "@/lib/domain/enums";
import { formatBnNumber } from "@/lib/format";
import type { EvidenceType, PublicReport } from "@/services/_shared/types";
import { MutedText, PanelHeader, PanelHeading, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

const MEDIA_ICON: Record<EvidenceType, typeof FileImage> = {
  image: FileImage,
  video: Video,
  audio: FileAudio,
  document: FileText,
};

export function ReportEvidenceGallery({ report }: { report: PublicReport }) {
  const items = report.evidence ?? [];

  // Do not render anything if there is no public evidence attached
  if (items.length === 0) {
    return null;
  }

  return (
    <SectionCard>
      {/* Evidence Card Header */}
      <PanelHeader tone="soft" density="roomy">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
              <FileCheck2 className="size-3.5" />
            </span>
            <div>
              <PanelTitle className="sm:text-lg">
                যাচাইযোগ্য প্রমাণ ও সংযুক্তি
              </PanelTitle>
              <CardDescription className="leading-relaxed">
                রিডাক্টেড প্রমাণপত্র ও অকাট্য নাগরিক উপাদান
              </CardDescription>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              
            >
              <ShieldCheck className="size-3 text-success mr-1" />
              <span>শুধুমাত্র Redacted পাবলিক সংস্করণ</span>
            </Badge>
            {items.length > 0 && (
              <Badge >
                {formatBnNumber(items.length)}টি ফাইল
              </Badge>
            )}
          </div>
        </div>
      </PanelHeader>

      <CardContent className="p-4 sm:p-6">
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const Icon = MEDIA_ICON[item.type] || FileText;
              const isVideo = item.type === "video";
              const typeMeta = EVIDENCE_TYPE_META[item.type] || {
                label: item.type,
              };

              return (
                <div
                  key={item.id}
                  className="group relative border-2 border-foreground bg-background shadow-hard-sm hover:shadow-hard hover:-translate-y-0.5 transition-all flex flex-col justify-between overflow-hidden"
                >
                  {/* Media Visual Header */}
                  <div
                    className={`relative grid h-28 sm:h-32 place-items-center border-b-2 border-foreground ${
                      isVideo ? "bg-foreground text-background" : "bg-muted/40"
                    }`}
                  >
                    <Icon
                      className={`size-8 sm:size-10 ${
                        isVideo ? "text-primary" : "text-foreground/70"
                      }`}
                    />

                    {isVideo && (
                      <span className="min-h-11 min-w-11 absolute grid size-9 place-items-center border border-background bg-primary text-primary-foreground shadow-[1px_1px_0_var(--background)]">
                        <Play className="ml-0.5 size-4 fill-current" />
                      </span>
                    )}

                    {/* Media Type Tag */}
                    <Badge
                      variant="secondary"
                      className="absolute top-2 left-2 text-[13px]"
                    >
                      {typeMeta.label}
                    </Badge>
                  </div>

                  {/* Caption & Details */}
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <p className="line-clamp-2 font-heading text-sm leading-snug font-bold text-foreground sm:text-base">
                        {item.title || "প্রমাণপত্র সংযুক্তি"}
                      </p>
                      {item.detail && (
                        <MutedText className="mt-1 line-clamp-2">
                          {item.detail}
                        </MutedText>
                      )}
                    </div>

                    {/* Action button */}
                    <div className="pt-2 border-t border-border">
                      {item.publicPath ? (
                        <Button
                          asChild
                          className="w-full hover:bg-primary hover:text-primary-foreground"
                          variant="outline"
                        >
                          <a
                            href={item.publicPath}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>নিরাপদ প্রিভিউ দেখুন</span>
                            <ExternalLink aria-hidden="true" />
                          </a>
                        </Button>
                      ) : (
                        <span className="block py-2 text-center text-sm font-medium text-muted-foreground">
                          সংরক্ষিত রিডাক্টেড রেকর্ড
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Secure Empty State */
          <div className="border-2 border-dashed border-foreground/50 bg-muted/20 p-6 sm:p-8 text-center space-y-2">
            <div className="mx-auto flex size-10 items-center justify-center border-2 border-foreground bg-background text-foreground">
              <FileQuestion className="size-5" />
            </div>
            <PanelHeading as="h4">
              এই নথিতে কোনো উন্মুক্ত পাবলিক প্রমাণ সংযুক্ত নেই
            </PanelHeading>
            <MutedText className="mx-auto max-w-md">
              নাগরিকের ব্যক্তিগত নিরাপত্তা ও গোপনীয়তা বজায় রাখতে অপরীক্ষিত বা ব্যক্তিগত তথ্যযুক্ত
              কোনো প্রমাণপত্র উন্মুক্ত করা হয় না। শুধুমাত্র আইনসম্মত রেড্যাক্টেড নথিই এখানে প্রকাশিত হয়।
            </MutedText>
          </div>
        )}
      </CardContent>
    </SectionCard>
  );
}
