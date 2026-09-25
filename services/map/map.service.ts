import { AREAS, type AreaSlug } from "@/lib/domain/geo";
import type { PublicReport, ReportCategory } from "@/services/_shared/types";

export interface AreaStats {
  slug: AreaSlug;
  nameBn: string;
  type: "পৌরসভা" | "ইউনিয়ন";
  reportCount: number;
  verifiedCount: number;
  verifiedRate: number;
  totalMoney: number;
  topCategories: Array<{ category: ReportCategory; count: number; nameBn: string }>;
  recentReports: Array<{
    id: string;
    publicId: number;
    title: string;
    slug: string;
    status: string;
    publishedAt: string;
  }>;
  coordinates: {
    x: number; // percentage 0-100 on SVG coordinate plane
    y: number; // percentage 0-100 on SVG coordinate plane
  };
  summary: string;
}

// Preset geographic layout coordinates for Shibchar Upazila
const AREA_COORDINATES: Record<string, { x: number; y: number; type: "পৌরসভা" | "ইউনিয়ন"; summary: string }> = {
  "shibchar-municipality": {
    x: 50,
    y: 45,
    type: "পৌরসভা",
    summary: "উপজেলা প্রশাসনিক কেন্দ্র, প্রধান বাণিজ্য এলাকা ও পৌর নাগরিক সেবা অঞ্চল।",
  },
  "kanthalbari": {
    x: 25,
    y: 22,
    type: "ইউনিয়ন",
    summary: "পদ্মা নদী তীরবর্তী ও ফেরিঘাট সংলগ্ন নৌ-পরিবহন ও স্থানীয় প্রশাসন অঞ্চল।",
  },
  "panchchar": {
    x: 65,
    y: 24,
    type: "ইউনিয়ন",
    summary: "এক্সপ্রেসওয়ে সংযোগ ও প্রধান বাণিজ্যিক করিডোর সংলগ্ন সেবা অঞ্চল।",
  },
  "charjanajat": {
    x: 38,
    y: 12,
    type: "ইউনিয়ন",
    summary: "চিলড্রেন চর ও নদী তীরবর্তী কৃষি ও স্থানীয় অবকাঠামো অঞ্চল।",
  },
  "madbarerchar": {
    x: 82,
    y: 18,
    type: "ইউনিয়ন",
    summary: "পদ্মা সেতু সংলগ্ন সংযোগ সড়ক ও হাইওয়ে সংলগ্ন নাগরিক সার্ভিস এলাকা।",
  },
  "bandarkhola": {
    x: 48,
    y: 28,
    type: "ইউনিয়ন",
    summary: "উপজেলা সদরের উত্তর প্রান্ত ও স্থানীয় বাজার সংলগ্ন এলাকা।",
  },
  "dattapara": {
    x: 75,
    y: 40,
    type: "ইউনিয়ন",
    summary: "ঐতিহাসিক অঞ্চল ও ঘনবসতিপূর্ণ জনপদ, যেখানে ভূমি ও জনসেবা সংক্রান্ত কার্যক্রম বিদ্যমান।",
  },
  "ditiyokhondo": {
    x: 32,
    y: 38,
    type: "ইউনিয়ন",
    summary: "উপজেলা সদরের পশ্চিম পার্শ্ববর্তী সংযোগ এলাকা ও পল্লী জনপদ।",
  },
  "nilkhi": {
    x: 22,
    y: 48,
    type: "ইউনিয়ন",
    summary: "পশ্চিমাঞ্চলীয় কৃষি ও গ্রামীণ বাজার কেন্দ্রিক ইউনিয়ন।",
  },
  "sannyasirchar": {
    x: 88,
    y: 35,
    type: "ইউনিয়ন",
    summary: "নদী অববাহিকা সংলগ্ন পূর্ব প্রান্তিক জনপদ ও চরাঞ্চল।",
  },
  "kutubpur": {
    x: 18,
    y: 34,
    type: "ইউনিয়ন",
    summary: "নদী তীরবর্তী ও কৃষিনির্ভর গ্রামীণ ইউনিয়ন।",
  },
  "kadirpur": {
    x: 60,
    y: 58,
    type: "ইউনিয়ন",
    summary: "উপজেলা সদর সংলগ্ন দক্ষিণ-পূর্ব কৃষি ও শিক্ষাঙ্গন অঞ্চল।",
  },
  "bhandarikandi": {
    x: 80,
    y: 55,
    type: "ইউনিয়ন",
    summary: "পূর্বাঞ্চলীয় জনবহুল ও বাজার এলাকা।",
  },
  "beheratala-dakshin": {
    x: 35,
    y: 72,
    type: "ইউনিয়ন",
    summary: "দক্ষিণাঞ্চলীয় সড়ক সংযোগ ও পল্লী বিদ্যুৎ সেবা এলাকা।",
  },
  "beheratala-uttar": {
    x: 32,
    y: 60,
    type: "ইউনিয়ন",
    summary: "উপজেলা কেন্দ্রের দক্ষিণ-পশ্চিম সীমান্ত ও গ্রামীণ হাট এলাকা।",
  },
  "banshkandi": {
    x: 52,
    y: 70,
    type: "ইউনিয়ন",
    summary: "দক্ষিণ কেন্দ্রীয় কৃষি অঞ্চল ও ইউনিয়ন পরিষদ সেবা কেন্দ্র।",
  },
  "umedpur": {
    x: 70,
    y: 72,
    type: "ইউনিয়ন",
    summary: "দক্ষিণ-পূর্ব গ্রামীণ জনপদ ও স্থানীয় ভূমি ব্যবস্থাপনা এলাকা।",
  },
  "bhadrasan": {
    x: 85,
    y: 75,
    type: "ইউনিয়ন",
    summary: "সীমান্তবর্তী পূর্ব জনপদ ও গ্রামীণ অবকাঠামো অঞ্চল।",
  },
  "shiruail": {
    x: 48,
    y: 88,
    type: "ইউনিয়ন",
    summary: "শিবচর উপজেলার সর্বদক্ষিণ প্রান্তিক ইউনিয়ন ও নদীপারের জনপদ।",
  },
};

const CATEGORY_NAMES_BN: Record<string, string> = {
  bribery: "ঘুষ ও আর্থিক দুর্নীতি",
  harassment: "হয়রানি ও অসদাচরণ",
  service_denial: "সেবা প্রদানে অস্বীকৃতি",
  delay: "অহেতুক কালক্ষেপণ",
  extortion: "চাঁদাবাজি ও জোরজবরদস্তি",
  negligence: "দায়িত্বে অবহেলা",
  misconduct: "পদমর্যাদার অপব্যবহার",
  other: "অন্যান্য অনিয়ম",
};

/**
 * Aggregates live public reports by union/municipality territory.
 */
export function buildTerritoryAnalytics(reports: PublicReport[]): {
  areas: AreaStats[];
  totalReports: number;
  totalMoney: number;
  totalVerified: number;
  averageVerifiedRate: number;
  topHotspot: AreaStats | null;
} {
  const reportsByArea = new Map<string, PublicReport[]>();

  for (const report of reports) {
    const slug = report.location?.area;
    if (slug) {
      const list = reportsByArea.get(slug) ?? [];
      list.push(report);
      reportsByArea.set(slug, list);
    }
  }

  let totalReports = 0;
  let totalMoney = 0;
  let totalVerified = 0;

  const areaStatsList: AreaStats[] = AREAS.map((area) => {
    const areaReports = reportsByArea.get(area.slug) ?? [];
    const count = areaReports.length;
    const verified = areaReports.filter((r) => r.verificationLevel !== "unverified").length;
    const rate = count > 0 ? Math.round((verified / count) * 100) : 0;

    let money = 0;
    const categoryCounts: Record<string, number> = {};

    for (const r of areaReports) {
      if (r.money?.amount) {
        money += r.money.amount;
      }
      categoryCounts[r.category] = (categoryCounts[r.category] ?? 0) + 1;
    }

    const topCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat, cnt]) => ({
        category: cat as ReportCategory,
        count: cnt,
        nameBn: CATEGORY_NAMES_BN[cat] ?? cat,
      }));

    const recentReports = areaReports.slice(0, 3).map((r) => ({
      id: r.id,
      publicId: r.publicId,
      title: r.title,
      slug: r.slug,
      status: r.status,
      publishedAt: r.publishedAt,
    }));

    totalReports += count;
    totalMoney += money;
    totalVerified += verified;

    const geoMeta = AREA_COORDINATES[area.slug] ?? {
      x: 50,
      y: 50,
      type: "ইউনিয়ন" as const,
      summary: "শিবচর উপজেলার প্রশাসনিক আওতাধীন এলাকা।",
    };

    return {
      slug: area.slug,
      nameBn: area.nameBn,
      type: geoMeta.type,
      reportCount: count,
      verifiedCount: verified,
      verifiedRate: rate,
      totalMoney: money,
      topCategories,
      recentReports,
      coordinates: { x: geoMeta.x, y: geoMeta.y },
      summary: geoMeta.summary,
    };
  });

  const sortedByReports = [...areaStatsList].sort((a, b) => b.reportCount - a.reportCount);
  const topHotspot = sortedByReports[0]?.reportCount > 0 ? sortedByReports[0] : null;
  const averageVerifiedRate = totalReports > 0 ? Math.round((totalVerified / totalReports) * 100) : 0;

  return {
    areas: areaStatsList,
    totalReports,
    totalMoney,
    totalVerified,
    averageVerifiedRate,
    topHotspot,
  };
}
