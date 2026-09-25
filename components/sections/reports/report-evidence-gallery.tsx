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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EVIDENCE_TYPE_META } from "@/lib/domain/enums";
import { formatBnNumber } from "@/lib/format";
import type { EvidenceType, PublicReport } from "@/services/_shared/types";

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
    <Card className="rounded-none border-2 border-foreground bg-card shadow-[3px_3px_0_var(--foreground)]">
      {/* Evidence Card Header */}
      <CardHeader className="border-b-2 border-foreground bg-muted/30 p-3.5 sm:p-5 rounded-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center border border-foreground bg-primary/20 text-primary rounded-none">
              <FileCheck2 className="size-3.5" />
            </span>
            <div>
              <CardTitle className="font-heading text-base sm:text-lg font-black text-foreground">
                যাচাইযোগ্য প্রমাণ ও সংযুক্তি
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                রিডাক্টেড প্রমাণপত্র ও অকাট্য নাগরিক উপাদান
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className="rounded-none border-foreground bg-background text-[10px] font-bold text-foreground"
            >
              <ShieldCheck className="size-3 text-emerald-600 mr-1" />
              <span>শুধুমাত্র Redacted পাবলিক সংস্করণ</span>
            </Badge>
            {items.length > 0 && (
              <Badge className="rounded-none bg-primary text-foreground text-[10px] font-black">
                {formatBnNumber(items.length)}টি ফাইল
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        {items.length > 0 ? (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const Icon = MEDIA_ICON[item.type] || FileText;
              const isVideo = item.type === "video";
              const typeMeta = EVIDENCE_TYPE_META[item.type] || {
                label: item.type,
              };

              return (
                <div
                  key={item.id}
                  className="group relative border-2 border-foreground bg-background rounded-none shadow-[2px_2px_0_var(--foreground)] hover:shadow-[4px_4px_0_var(--foreground)] hover:-translate-y-0.5 transition-all flex flex-col justify-between overflow-hidden"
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
                      <span className="absolute grid size-9 place-items-center rounded-none border border-background bg-primary text-foreground shadow-[1px_1px_0_var(--background)]">
                        <Play className="ml-0.5 size-4 fill-current" />
                      </span>
                    )}

                    {/* Media Type Tag */}
                    <Badge
                      variant="secondary"
                      className="absolute left-2 top-2 rounded-none border border-foreground bg-background text-[10px] font-bold text-foreground shadow-[1px_1px_0_var(--foreground)]"
                    >
                      {typeMeta.label}
                    </Badge>
                  </div>

                  {/* Caption & Details */}
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-heading text-xs sm:text-sm font-bold text-foreground leading-snug line-clamp-2">
                        {item.title || "প্রমাণপত্র সংযুক্তি"}
                      </p>
                      {item.detail && (
                        <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                          {item.detail}
                        </p>
                      )}
                    </div>

                    {/* Action button */}
                    <div className="pt-2 border-t border-border">
                      {item.publicPath ? (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="w-full h-8 rounded-none border border-foreground text-xs font-bold shadow-[1px_1px_0_var(--foreground)] hover:bg-primary hover:text-foreground transition-all gap-1 cursor-pointer"
                        >
                          <a
                            href={item.publicPath}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>নিরাপদ প্রিভিউ দেখুন</span>
                            <ExternalLink className="size-3" />
                          </a>
                        </Button>
                      ) : (
                        <span className="text-[10px] text-muted-foreground font-medium block text-center py-1">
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
            <h4 className="font-heading text-sm sm:text-base font-bold text-foreground">
              এই নথিতে কোনো উন্মুক্ত পাবলিক প্রমাণ সংযুক্ত নেই
            </h4>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              নাগরিকের ব্যক্তিগত নিরাপত্তা ও গোপনীয়তা বজায় রাখতে অপরীক্ষিত বা ব্যক্তিগত তথ্যযুক্ত
              কোনো প্রমাণপত্র উন্মুক্ত করা হয় না। শুধুমাত্র আইনসম্মত রেড্যাক্টেড নথিই এখানে প্রকাশিত হয়।
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
