/**
 * Map area view-model: the backend per-area aggregate (`getAreaStatistics`,
 * GET /statistics/areas) joined onto the canonical `AREAS` geography.
 *
 * This replaces the old client-side aggregation over `getReports({limit:100})`,
 * which silently capped every count at the latest 100 reports. Counts here
 * are the server aggregate over all published reports; an area with no row
 * in the response genuinely has zero. Breakdowns the endpoint may omit
 * (verified count, money, categories, statuses) stay `null`/empty so the UI
 * can say "—" instead of inventing a zero.
 *
 * Node layout (x/y + summary) is presentation data for the stylised map; it
 * lived in `services/map/map.service.ts` next to the dead client aggregation.
 * That module has no remaining callers once the board reads aggregates.
 */

import {
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
  type ReportCategory,
  type ReportStatus,
  type VerificationLevel,
} from "@/lib/domain/enums";
import { AREAS, MUNICIPALITY, type AreaSlug } from "@/lib/domain/geo";
import type { AreaStatistics } from "@/services";

export interface MapAreaStats {
  slug: AreaSlug;
  nameBn: string;
  type: "পৌরসভা" | "ইউনিয়ন";
  reportCount: number;
  /** `null` when the aggregate endpoint did not send a verified count. */
  verifiedCount: number | null;
  verifiedRate: number | null;
  /** `null` when the aggregate endpoint did not send a money total. */
  totalMoney: number | null;
  topCategories: Array<{
    category: ReportCategory;
    /** `null` when only the top category (not its count) was sent. */
    count: number | null;
    nameBn: string;
  }>;
  byStatus: Array<{ status: ReportStatus; count: number; nameBn: string }>;
  byVerification: Array<{
    level: VerificationLevel;
    count: number;
    nameBn: string;
  }>;
  moneyRequested: number | null;
  moneyPaid: number | null;
  evidenceRate: number | null;
  responseRate: number | null;
  latestPublishedAt: string | null;
  institutionCount: number | null;
  coordinates: { x: number; y: number };
  summary: string;
}

export interface MapAnalytics {
  areas: MapAreaStats[];
  totalReports: number;
  /** Reports whose area has no map node (unknown/non-canonical slug). */
  unmappedReports: number;
  areasWithReports: number;
  totalMoney: number | null;
  totalVerified: number | null;
  averageVerifiedRate: number | null;
  latestPublishedAt: string | null;
  /** Strictly-ahead top area; null on a tie (a tie is not a finding). */
  topHotspot: MapAreaStats | null;
  tiedTopCount: number;
}

// Preset geographic layout coordinates for Shibchar Upazila (percentages on
// the stylised SVG plane — deliberately not real coordinates).
const AREA_LAYOUT: Record<string, { x: number; y: number; summary: string }> = {
  "shibchar-municipality": {
    x: 50,
    y: 45,
    summary: "উপজেলা প্রশাসনিক কেন্দ্র, প্রধান বাণিজ্য এলাকা ও পৌর নাগরিক সেবা অঞ্চল।",
  },
  "kanthalbari": {
    x: 25,
    y: 22,
    summary: "পদ্মা নদী তীরবর্তী ও ফেরিঘাট সংলগ্ন নৌ-পরিবহন ও স্থানীয় প্রশাসন অঞ্চল।",
  },
  "panchchar": {
    x: 65,
    y: 24,
    summary: "এক্সপ্রেসওয়ে সংযোগ ও প্রধান বাণিজ্যিক করিডোর সংলগ্ন সেবা অঞ্চল।",
  },
  "charjanajat": {
    x: 38,
    y: 12,
    summary: "চিলড্রেন চর ও নদী তীরবর্তী কৃষি ও স্থানীয় অবকাঠামো অঞ্চল।",
  },
  "madbarerchar": {
    x: 82,
    y: 18,
    summary: "পদ্মা সেতু সংলগ্ন সংযোগ সড়ক ও হাইওয়ে সংলগ্ন নাগরিক সার্ভিস এলাকা।",
  },
  "bandarkhola": {
    x: 48,
    y: 28,
    summary: "উপজেলা সদরের উত্তর প্রান্ত ও স্থানীয় বাজার সংলগ্ন এলাকা।",
  },
  "dattapara": {
    x: 75,
    y: 40,
    summary: "ঐতিহাসিক অঞ্চল ও ঘনবসতিপূর্ণ জনপদ, যেখানে ভূমি ও জনসেবা সংক্রান্ত কার্যক্রম বিদ্যমান।",
  },
  "ditiyokhondo": {
    x: 32,
    y: 38,
    summary: "উপজেলা সদরের পশ্চিম পার্শ্ববর্তী সংযোগ এলাকা ও পল্লী জনপদ।",
  },
  "nilkhi": {
    x: 22,
    y: 48,
    summary: "পশ্চিমাঞ্চলীয় কৃষি ও গ্রামীণ বাজার কেন্দ্রিক ইউনিয়ন।",
  },
  "sannyasirchar": {
    x: 88,
    y: 35,
    summary: "নদী অববাহিকা সংলগ্ন পূর্ব প্রান্তিক জনপদ ও চরাঞ্চল।",
  },
  "kutubpur": {
    x: 18,
    y: 34,
    summary: "নদী তীরবর্তী ও কৃষিনির্ভর গ্রামীণ ইউনিয়ন।",
  },
  "kadirpur": {
    x: 60,
    y: 58,
    summary: "উপজেলা সদর সংলগ্ন দক্ষিণ-পূর্ব কৃষি ও শিক্ষাঙ্গন অঞ্চল।",
  },
  "bhandarikandi": {
    x: 80,
    y: 55,
    summary: "পূর্বাঞ্চলীয় জনবহুল ও বাজার এলাকা।",
  },
  "beheratala-dakshin": {
    x: 35,
    y: 72,
    summary: "দক্ষিণাঞ্চলীয় সড়ক সংযোগ ও পল্লী বিদ্যুৎ সেবা এলাকা।",
  },
  "beheratala-uttar": {
    x: 32,
    y: 60,
    summary: "উপজেলা কেন্দ্রের দক্ষিণ-পশ্চিম সীমান্ত ও গ্রামীণ হাট এলাকা।",
  },
  "banshkandi": {
    x: 52,
    y: 70,
    summary: "দক্ষিণ কেন্দ্রীয় কৃষি অঞ্চল ও ইউনিয়ন পরিষদ সেবা কেন্দ্র।",
  },
  "umedpur": {
    x: 70,
    y: 72,
    summary: "দক্ষিণ-পূর্ব গ্রামীণ জনপদ ও স্থানীয় ভূমি ব্যবস্থাপনা এলাকা।",
  },
  "bhadrasan": {
    x: 85,
    y: 75,
    summary: "সীমান্তবর্তী পূর্ব জনপদ ও গ্রামীণ অবকাঠামো অঞ্চল।",
  },
  "shiruail": {
    x: 48,
    y: 88,
    summary: "শিবচর উপজেলার সর্বদক্ষিণ প্রান্তিক ইউনিয়ন ও নদীপারের জনপদ।",
  },
};


/**
 * Joins the server aggregate onto every reportable area. Rows whose slug is
 * not in `AREAS` (e.g. "unknown") have no map node; they still count in the
 * backend grand total, which is what `totalReports` reports.
 */
export function buildMapAnalytics(statistics: AreaStatistics): MapAnalytics {
  const bySlug = new Map(statistics.areas.map((row) => [row.area, row]));

  const areas: MapAreaStats[] = AREAS.map((area) => {
    const row = bySlug.get(area.slug);
    const reportCount = row?.total ?? 0;
    const verifiedCount = row?.verifiedCount ?? null;
    const layout = AREA_LAYOUT[area.slug] ?? {
      x: 50,
      y: 50,
      summary: "শিবচর উপজেলার প্রশাসনিক আওতাধীন এলাকা।",
    };

    const topCategories = row?.byCategory?.length
      ? [...row.byCategory]
          .sort((a, b) => b.count - a.count)
          .slice(0, 3)
          .map((entry) => ({
            category: entry.category,
            count: entry.count,
            nameBn: REPORT_CATEGORY_META[entry.category].label,
          }))
      : row?.topCategory
        ? [
            {
              category: row.topCategory,
              count: null,
              nameBn: REPORT_CATEGORY_META[row.topCategory].label,
            },
          ]
        : [];

    return {
      slug: area.slug,
      nameBn: area.nameBn,
      type: area.slug === MUNICIPALITY.slug ? "পৌরসভা" : "ইউনিয়ন",
      reportCount,
      verifiedCount,
      verifiedRate:
        verifiedCount !== null && reportCount > 0
          ? Math.round((verifiedCount / reportCount) * 100)
          : null,
      totalMoney: row?.totalAmount ?? null,
      topCategories,
      byStatus: (row?.byStatus ?? []).map((entry) => ({
        status: entry.status,
        count: entry.count,
        nameBn: REPORT_STATUS_META[entry.status].label,
      })),
      byVerification: (row?.byVerification ?? []).map((entry) => ({
        level: entry.level,
        count: entry.count,
        nameBn: VERIFICATION_LEVEL_META[entry.level].label,
      })),
      moneyRequested: row?.moneyRequested ?? null,
      moneyPaid: row?.moneyPaid ?? null,
      evidenceRate: row?.evidenceRate ?? null,
      responseRate: row?.responseRate ?? null,
      latestPublishedAt: row?.latestPublishedAt ?? null,
      institutionCount: row?.institutionCount ?? null,
      coordinates: { x: layout.x, y: layout.y },
      summary: layout.summary,
    };
  });

  const knownMoney = areas.filter((a) => a.totalMoney !== null);
  const knownVerified = areas.filter((a) => a.verifiedCount !== null);
  const totalVerified = knownVerified.length
    ? knownVerified.reduce((sum, a) => sum + (a.verifiedCount ?? 0), 0)
    : null;
  const sorted = [...areas].sort((a, b) => b.reportCount - a.reportCount);
  const mappedReports = areas.reduce((sum, a) => sum + a.reportCount, 0);
  const topCount = sorted[0]?.reportCount ?? 0;
  const tiedTopCount =
    topCount > 0 ? areas.filter((a) => a.reportCount === topCount).length : 0;
  const latestPublishedAt =
    areas
      .map((a) => a.latestPublishedAt)
      .filter((value): value is string => Boolean(value))
      .sort()
      .at(-1) ?? null;

  return {
    areas,
    totalReports: statistics.total,
    unmappedReports: Math.max(0, statistics.total - mappedReports),
    areasWithReports: areas.filter((a) => a.reportCount > 0).length,
    latestPublishedAt,
    tiedTopCount,
    totalMoney: knownMoney.length
      ? knownMoney.reduce((sum, a) => sum + (a.totalMoney ?? 0), 0)
      : null,
    totalVerified,
    averageVerifiedRate:
      totalVerified !== null && statistics.total > 0
        ? Math.round((totalVerified / statistics.total) * 100)
        : null,
    topHotspot:
      topCount > 0 && tiedTopCount === 1 ? sorted[0] : null,
  };
}
