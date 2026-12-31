/**
 * API response adapters — allowlist mapping, fail-closed.
 *
 * Everything the public UI renders passes through here, so this file is a
 * privacy boundary, not a convenience shim:
 *
 *  - Unknown/missing report status is NEVER defaulted to "published".
 *    It becomes "archived" (not publicly listable by the service layer,
 *    which filters to public statuses) so an unpublished record cannot
 *    render as public because a field was absent.
 *  - Title/summary are never sliced out of the raw narrative. If the
 *    backend did not send a redacted public title/summary, a neutral
 *    Bengali placeholder is shown instead of unredacted text.
 *  - Narrative is taken only from an explicitly public field
 *    (`publicNarrative`), or from `narrative` when the record is already
 *    in a public status. `rawNarrative` is staff-only and is never copied
 *    into a PublicReport.
 *  - Evidence is allowlisted field-by-field and only `redacted_public`
 *    items survive into a public report. Original filenames, hashes and
 *    staff review paths cannot leak through a spread.
 *  - A reported person's name survives only when the backend explicitly
 *    marks the name visibility as approved/published/official record.
 *  - Dates are never invented: an invalid/missing date stays empty so the
 *    UI shows "—" instead of a fabricated "just published" timestamp.
 */

import type {
  Appeal,
  AuditLogEntry,
  EvidenceRecord,
  EvidenceSummary,
  EvidenceVisibility,
  Flag,
  Institution,
  InstitutionCandidate,
  InstitutionResponse,
  PersonCandidate,
  ModerationReport,
  PublicReport,
  ReporterMessage,
  ReportTimelineEntry,
  StaffUser,
} from "@/services/_shared/types";
import {
  APPEAL_REASONS,
  APPEAL_STATUSES,
  DATE_PRECISIONS,
  EVIDENCE_TYPES,
  EVIDENCE_VISIBILITIES,
  FLAG_REASONS,
  FLAG_STATUSES,
  INSTITUTION_CATEGORIES,
  INSTITUTION_TYPES,
  MONEY_TYPES,
  OFFICE_LEVELS,
  PUBLIC_REPORT_STATUSES,
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  VERIFICATION_LEVELS,
  type AppealReason,
  type AppealStatus,
  type DatePrecision,
  type EvidenceType,
  type FlagReason,
  type FlagStatus,
  type InstitutionCategory,
  type InstitutionType,
  type MoneyType,
  type OfficeLevel,
  type ReportCategory,
  type ReportStatus,
  type UserRole,
  type VerificationLevel,
} from "@/lib/domain/enums";
import { officeNameBn } from "@/lib/domain/office-name";
import { fromBnDigits } from "@/lib/format";
import {
  asArray,
  asRecord,
  pickString,
  toFiniteNumber,
  toNonNegativeInt,
  type UnknownRecord,
} from "@/services/_shared/envelope";

function toIsoString(value: unknown): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }
  if (typeof value === "string" && value.trim() !== "") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }
  return "";
}

function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function pickOptionalEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

function adaptEvidenceSummary(value: unknown): EvidenceSummary | null {
  const item = asRecord(value);
  if (!item) return null;
  // Fail-closed: only explicitly redacted-public evidence is public.
  if (item.visibility !== "redacted_public") return null;
  const id = pickString(item, "id", "_id");
  if (!id) return null;
  const publicPath = pickString(item, "publicPath", "url");
  return {
    id,
    type: pickEnum<EvidenceType>(item.type, EVIDENCE_TYPES, "document"),
    title: pickString(item, "title", "caption") ?? "সংযুক্ত প্রমাণ",
    detail: pickString(item, "detail", "description"),
    visibility: "redacted_public",
    verified: item.verified === true ? true : undefined,
    // Only same-site or https paths; never a javascript:/data: URL.
    publicPath:
      publicPath && (publicPath.startsWith("/") || publicPath.startsWith("https://"))
        ? publicPath
        : undefined,
    metadataRemovedAt: toIsoString(item.metadataRemovedAt) || undefined,
  };
}

export function adaptInstitutionResponse(
  value: unknown,
): InstitutionResponse | null {
  const item = asRecord(value);
  if (!item) return null;
  const body = pickString(item, "body", "response", "text", "message");
  if (!body) return null;
  const institution = asRecord(item.institutionId) ?? asRecord(item.institution);
  return {
    id: pickString(item, "id", "_id") ?? "",
    institutionId:
      pickString(institution, "id", "_id") ??
      (typeof item.institutionId === "string" ? item.institutionId : ""),
    institutionSlug:
      pickString(item, "institutionSlug") ?? pickString(institution, "slug"),
    institutionName:
      pickString(item, "institutionName") ??
      pickString(institution, "nameBn", "name"),
    reportId:
      typeof item.reportId === "string"
        ? item.reportId
        : pickString(asRecord(item.reportId), "id", "_id"),
    body,
    respondedAt: toIsoString(item.respondedAt ?? item.createdAt ?? item.at),
    // `status: "published"` is visibility, NOT responder verification —
    // only the explicit verified flag counts.
    verified:
      item.verified === true ||
      item.isVerified === true ||
      item.verificationStatus === "verified",
  };
}

function adaptResponses(value: unknown): InstitutionResponse[] {
  return asArray(value)
    .map(adaptInstitutionResponse)
    .filter((item): item is InstitutionResponse => item !== null)
    .sort((a, b) => a.respondedAt.localeCompare(b.respondedAt));
}

/**
 * Timeline entries are real backend events only — the frontend never
 * synthesises "submitted/published" steps. Backends have emitted the
 * event under `status`, `type`, `event` or `action`; all are accepted,
 * and non-status events (institution response, appeal, flag) keep their
 * kind/label so the UI can name them honestly.
 */
const TIMELINE_KIND_TO_STATUS: Record<string, ReportStatus> = {
  submitted: "submitted",
  received: "submitted",
  created: "submitted",
  under_review: "under_review",
  review_started: "under_review",
  awaiting_redaction: "under_review",
  needs_info: "needs_info",
  info_requested: "needs_info",
  published: "published",
  resolved: "resolved",
  rejected: "rejected",
  removed: "removed",
  archived: "archived",
  institution_response: "published",
  response: "published",
  appeal: "published",
  flag: "published",
};

export function adaptTimeline(value: unknown): ReportTimelineEntry[] {
  const seen = new Set<string>();
  return asArray(value)
    .map((entry): ReportTimelineEntry | null => {
      const item = asRecord(entry);
      if (!item) return null;
      const kind =
        pickString(item, "status", "type", "event", "action") ?? "";
      const status = TIMELINE_KIND_TO_STATUS[kind];
      if (!status) return null;
      const at = toIsoString(item.at ?? item.createdAt ?? item.timestamp);
      const note = pickString(item, "note", "message", "description");
      const key = `${kind}|${at}|${note ?? ""}`;
      if (seen.has(key)) return null;
      seen.add(key);
      return {
        id: pickString(item, "id", "_id") ?? key,
        status,
        kind: kind !== status ? kind : undefined,
        label: pickString(item, "label", "title"),
        note,
        at,
      };
    })
    .filter((item): item is ReportTimelineEntry => item !== null)
    .sort((a, b) => a.at.localeCompare(b.at));
}

const NAME_VISIBLE = new Set(["approved", "published", "official_record"]);

function adaptReportedPerson(
  value: unknown,
): PublicReport["reportedPerson"] {
  const person = asRecord(value);
  if (!person) return undefined;
  const visibility = pickString(person, "nameVisibility", "visibility");
  if (!visibility || !NAME_VISIBLE.has(visibility)) return undefined;
  const name = pickString(person, "name", "fullName");
  if (!name) return undefined;
  return {
    slug: pickString(person, "slug"),
    name,
    designation: pickString(person, "designation"),
  };
}

export function adaptPublicReport(value: unknown): PublicReport {
  const report: UnknownRecord = asRecord(value) ?? {};

  const caseIdRaw = report.caseId ?? report.publicId;
  const publicId =
    typeof caseIdRaw === "number"
      ? caseIdRaw
      : Number.parseInt(fromBnDigits(String(caseIdRaw ?? "")).replace(/\D/g, ""), 10) || 0;

  const populatedInstitution =
    asRecord(report.institutionId) ?? asRecord(report.institution);

  // Fail-closed status: missing/unknown is archived, never published.
  // Legacy backend spellings map to the canonical frontend statuses.
  const statusAlias: Record<string, ReportStatus> = {
    received: "submitted",
    awaiting_redaction: "under_review",
    pending: "submitted",
  };
  const status =
    statusAlias[String(report.status)] ??
    pickEnum<ReportStatus>(report.status, REPORT_STATUSES, "archived");
  const isPublic = (PUBLIC_REPORT_STATUSES as readonly string[]).includes(status);

  const moneyRecord = asRecord(report.money);
  const moneyAmount = moneyRecord
    ? toFiniteNumber(moneyRecord.amount, Number.NaN)
    : toFiniteNumber(report.moneyAmount, Number.NaN);

  const incidentRecord = asRecord(report.incidentDate);

  return {
    id: pickString(report, "id", "_id") ?? "",
    publicId,
    slug: pickString(report, "slug") ?? pickString(report, "caseId") ?? "",
    title: pickString(report, "title", "publicTitle") ?? "নাগরিক রিপোর্ট",
    summary: pickString(report, "summary", "publicSummary") ?? "",
    narrative:
      pickString(report, "publicNarrative") ??
      (isPublic ? pickString(report, "narrative") : undefined),
    category: pickEnum<ReportCategory>(report.category, REPORT_CATEGORIES, "other"),
    status,
    verificationLevel: pickEnum<VerificationLevel>(
      report.verificationLevel,
      VERIFICATION_LEVELS,
      "unverified",
    ),
    institution: {
      id:
        pickString(populatedInstitution, "id", "_id") ??
        (typeof report.institutionId === "string" ? report.institutionId : ""),
      nameBn:
        pickString(populatedInstitution, "nameBn", "name") ??
        pickString(report, "institutionName") ??
        "",
      slug:
        pickString(report, "institutionSlug") ??
        pickString(populatedInstitution, "slug") ??
        "",
    },
    institutionName: pickString(report, "institutionName"),
    institutionNameUnknown: report.institutionNameUnknown === true,
    reportedPerson: adaptReportedPerson(report.reportedPerson),
    location: {
      area:
        pickString(report, "area", "incidentLocation") ??
        pickString(asRecord(report.location), "area") ??
        "unknown",
      officeName: officeNameBn(
        pickString(report, "officeName") ??
          pickString(asRecord(report.location), "officeName"),
      ),
    },
    incidentDate:
      typeof report.incidentDate === "string"
        ? {
            from: report.incidentDate,
            precision:
              report.incidentDatePrecision === "approximate"
                ? "month"
                : pickEnum<DatePrecision>(
                    report.incidentDatePrecision,
                    DATE_PRECISIONS,
                    "unknown",
                  ),
          }
        : incidentRecord
          ? {
              from: pickString(incidentRecord, "from"),
              to: pickString(incidentRecord, "to"),
              precision: pickEnum<DatePrecision>(
                incidentRecord.precision,
                DATE_PRECISIONS,
                "unknown",
              ),
            }
          : undefined,
    money: Number.isFinite(moneyAmount)
      ? {
          amount: moneyAmount,
          currency: pickString(moneyRecord, "currency") ?? "BDT",
          type: pickEnum<MoneyType>(
            moneyRecord?.type ?? report.moneyType,
            MONEY_TYPES,
            "unknown",
          ),
          officialFee: (() => {
            const fee = toFiniteNumber(
              moneyRecord?.officialFee ?? report.officialFee,
              Number.NaN,
            );
            return Number.isFinite(fee) ? fee : undefined;
          })(),
        }
      : undefined,
    publicEvidenceCount: (() => {
      const count = toFiniteNumber(
        report.publicEvidenceCount ?? report.evidenceCount,
        Number.NaN,
      );
      return Number.isFinite(count) && count >= 0
        ? Math.floor(count)
        : undefined;
    })(),
    responseCount: (() => {
      const count = toFiniteNumber(report.responseCount, Number.NaN);
      return Number.isFinite(count) && count >= 0
        ? Math.floor(count)
        : undefined;
    })(),
    evidence: asArray(report.evidence)
      .map(adaptEvidenceSummary)
      .filter((item): item is EvidenceSummary => item !== null),
    responses: adaptResponses(report.responses),
    timeline: adaptTimeline(report.timeline),
    publishedAt: toIsoString(report.publishedAt),
    updatedAt: toIsoString(report.updatedAt ?? report.createdAt),
  };
}

function adaptStaffEvidence(value: unknown): EvidenceSummary | null {
  const item = asRecord(value);
  if (!item) return null;
  const id = pickString(item, "id", "_id");
  if (!id) return null;
  const visibility = pickEnum<EvidenceVisibility>(
    item.visibility,
    EVIDENCE_VISIBILITIES,
    "private",
  );
  const reviewPath = pickString(
    item,
    "reviewPath",
    "downloadPath",
    "url",
    "fileUrl",
  );
  const publicPath = pickString(item, "publicPath");
  const safePath = (path?: string) =>
    path && (path.startsWith("/") || path.startsWith("https://"))
      ? path
      : undefined;
  const fileSize = toFiniteNumber(item.fileSize ?? item.sizeBytes, Number.NaN);
  return {
    id,
    type: pickEnum<EvidenceType>(item.type, EVIDENCE_TYPES, "document"),
    title:
      pickString(item, "title", "caption", "originalFilename", "originalName") ??
      "সংযুক্ত প্রমাণ",
    detail:
      pickString(item, "detail", "description") ??
      (Number.isFinite(fileSize) && fileSize > 0
        ? `${Math.ceil(fileSize / 1024)} KB`
        : undefined),
    visibility,
    // Verification and visibility are separate facts; keep both.
    verified: typeof item.verified === "boolean" ? item.verified : undefined,
    hasRedactedCopy:
      typeof item.hasRedactedCopy === "boolean"
        ? item.hasRedactedCopy
        : undefined,
    mimeType: pickString(item, "mimeType", "mimetype", "contentType"),
    // A public path is only real when the backend sent one (it does so
    // only when a metadata-stripped derivative exists) — never fall
    // back to the staff review path and call it public.
    publicPath: visibility === "redacted_public" ? safePath(publicPath) : undefined,
    reviewPath: safePath(reviewPath),
    metadataRemovedAt: toIsoString(item.metadataRemovedAt) || undefined,
  };
}

export function adaptEvidenceRecord(value: unknown): EvidenceRecord | null {
  const item = asRecord(value);
  const summary = adaptStaffEvidence(value);
  if (!item || !summary) return null;
  return {
    ...summary,
    reportSlug: pickString(item, "reportSlug", "caseId") ?? "",
    originalName:
      pickString(item, "originalName", "originalFilename", "filename") ?? "",
    mimeType: pickString(item, "mimeType", "mimetype", "contentType") ?? "",
    sizeBytes: toNonNegativeInt(item.sizeBytes ?? item.fileSize ?? item.size),
    sha256: pickString(item, "sha256", "hash") ?? "",
    virusScan: pickEnum(item.virusScan, ["pending", "clean", "infected"] as const, "pending"),
    reviewedAt: toIsoString(item.reviewedAt ?? item.verifiedAt) || undefined,
  };
}

/** Reporter-facing thread for staff; internal notes never enter here. */
function adaptReporterMessages(value: unknown): ReporterMessage[] {
  return asArray(value)
    .map((entry, index): ReporterMessage | null => {
      const item = asRecord(entry);
      if (!item) return null;
      const body = pickString(item, "body", "message", "text");
      if (!body?.trim()) return null;
      return {
        id: pickString(item, "id", "_id") ?? `msg-${index}`,
        from: item.from === "reporter" ? "reporter" : "moderator",
        body,
        kind: pickString(item, "kind") ?? "moderator_message",
        at: toIsoString(item.at ?? item.createdAt),
      };
    })
    .filter((item): item is ReporterMessage => item !== null)
    .sort((a, b) => a.at.localeCompare(b.at));
}

export function adaptModerationReport(value: unknown): ModerationReport {
  const report: UnknownRecord = asRecord(value) ?? {};
  const base = adaptPublicReport(report);
  const assigned = asRecord(report.assignedTo);
  const rawNarrative =
    pickString(report, "rawNarrative", "narrative") ?? "";
  const currentNarrative = pickString(report, "narrative");
  // A saved redaction is a current narrative that differs from the raw
  // submission. When they are identical nothing has been redacted yet,
  // so editors get undefined (blank) instead of raw text as a prefill.
  const redactedNarrative =
    currentNarrative && currentNarrative.trim() !== rawNarrative.trim()
      ? currentNarrative
      : undefined;
  return {
    ...base,
    // Staff surface only — this adapter must never feed a public page.
    // The decision form's public narrative starts from the saved
    // redaction when one exists; the public adapter's withholding of
    // unpublished narrative is overridden only with that redacted text.
    narrative: redactedNarrative ?? base.narrative,
    rawNarrative,
    redactedNarrative,
    // Fail-closed: absent flag means no general staff contact.
    enableAnonymousInbox: report.enableAnonymousInbox === true,
    reporterMessages: adaptReporterMessages(
      report.reporterMessages ?? report.messages,
    ),
    piiFindings: asArray(report.piiFindings).filter(
      (item): item is string => typeof item === "string",
    ),
    // Staff see every evidence item, not only redacted-public ones.
    responseCount: (() => {
      const count = toFiniteNumber(report.responseCount, Number.NaN);
      return Number.isFinite(count) && count >= 0
        ? Math.floor(count)
        : undefined;
    })(),
    evidence: asArray(report.evidence)
      .map(adaptStaffEvidence)
      .filter((item): item is EvidenceSummary => item !== null),
    accused: (() => {
      const list = asArray(report.accused)
        .map((entry) => {
          const item = asRecord(entry);
          return item
            ? {
                nameSubmitted: pickString(item, "nameSubmitted", "name"),
                designationSubmitted: pickString(
                  item,
                  "designationSubmitted",
                  "designation",
                ),
              }
            : null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
      if (list.length > 0) return list;
      const name = pickString(report, "accusedName");
      const designation = pickString(report, "accusedDesignation");
      return name || designation
        ? [{ nameSubmitted: name, designationSubmitted: designation }]
        : [];
    })(),
    moderatorNotes: asArray(report.moderatorNotes)
      .map((entry) => {
        const item = asRecord(entry);
        if (!item) return null;
        return {
          id: pickString(item, "id", "_id") ?? "",
          author: pickString(item, "author", "authorName") ?? "",
          body: pickString(item, "body", "note") ?? "",
          at: toIsoString(item.at ?? item.createdAt),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
    redactionNotes: pickString(report, "redactionNotes"),
    // The internal block always carries piiFindings (possibly []); the
    // public block never does. That presence is the visibility signal.
    internalVisible: Array.isArray(report.piiFindings),
    submittedAt: toIsoString(report.submittedAt ?? report.createdAt),
    assignedTo:
      assigned && pickString(assigned, "id", "_id")
        ? {
            id: pickString(assigned, "id", "_id") ?? "",
            name: pickString(assigned, "name") ?? "",
          }
        : undefined,
  };
}

export function adaptInstitution(value: unknown): Institution {
  const institution: UnknownRecord = asRecord(value) ?? {};

  const categoryAliases: Record<string, InstitutionCategory> = {
    health: "healthcare",
    land_administration: "land",
    law: "law_enforcement",
  };
  const rawCategory = pickString(institution, "category") ?? "other";
  const category = (INSTITUTION_CATEGORIES as readonly string[]).includes(rawCategory)
    ? (rawCategory as InstitutionCategory)
    : (categoryAliases[rawCategory] ?? "other");

  const typeAliases: Record<string, InstitutionType> = {
    upazila: "government",
    hospital: "government",
    ac_land_office: "government",
    police_station: "government",
    municipality: "government",
    union_parishad: "government",
  };
  const rawType = pickString(institution, "type") ?? "other";
  const type = (INSTITUTION_TYPES as readonly string[]).includes(rawType)
    ? (rawType as InstitutionType)
    : (typeAliases[rawType] ?? "other");

  const rawLevel = pickString(institution, "officeLevel") ?? "";
  const officeLevel: OfficeLevel = (OFFICE_LEVELS as readonly string[]).includes(rawLevel)
    ? (rawLevel as OfficeLevel)
    : rawType === "municipality"
      ? "municipality"
      : rawType === "upazila" ||
          rawType === "hospital" ||
          rawType === "ac_land_office" ||
          rawType === "police_station"
        ? "upazila"
        : "branch";

  const metrics = asRecord(institution.metrics);
  const totalReports = toNonNegativeInt(
    metrics?.totalReports ?? institution.reportCount,
  );
  const byCategory = asArray(metrics?.byCategory)
    .map((entry) => {
      const item = asRecord(entry);
      if (!item) return null;
      return {
        category: pickEnum<ReportCategory>(item.category, REPORT_CATEGORIES, "other"),
        count: toNonNegativeInt(item.count),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const location = asRecord(institution.location);
  const area =
    pickString(institution, "area") ?? pickString(location, "area");

  return {
    id: pickString(institution, "id", "_id") ?? "",
    slug: pickString(institution, "slug") ?? "",
    organizationKind: pickString(institution, "organizationKind", "type"),
    directoryGroup: pickOptionalEnum(institution.directoryGroup, [
      "union_parishad",
      "government_office",
      "healthcare",
      "education",
      "other",
    ] as const),
    source: pickOptionalEnum(institution.source, [
      "registry",
      "reported_name",
    ] as const),
    nameBn: pickString(institution, "nameBn", "name") ?? "",
    nameEn: pickString(institution, "nameEn"),
    category,
    type,
    officeLevel,
    parentInstitutionSlug: pickString(institution, "parentInstitutionSlug"),
    location: {
      area,
      addressPublic:
        pickString(institution, "address") ??
        pickString(location, "addressPublic"),
    },
    website: (() => {
      const site = pickString(institution, "website");
      return site && /^https?:\/\//.test(site) ? site : undefined;
    })(),
    description: pickString(institution, "description"),
    status: institution.status === "archived" ? "archived" : "active",
    metrics: {
      totalReports,
      recentReports: toNonNegativeInt(metrics?.recentReports),
      evidenceRate: Math.min(1, Math.max(0, toFiniteNumber(metrics?.evidenceRate))),
      responseRate: Math.min(1, Math.max(0, toFiniteNumber(metrics?.responseRate))),
      byCategory,
      weightedReports:
        metrics?.weightedReports === undefined
          ? undefined
          : toFiniteNumber(metrics.weightedReports),
      lastUpdatedAt: toIsoString(metrics?.lastUpdatedAt ?? institution.updatedAt) || undefined,
      firstPublishedAt: toIsoString(metrics?.firstPublishedAt) || undefined,
      reportedAmount:
        metrics?.reportedAmount === undefined
          ? undefined
          : toFiniteNumber(metrics.reportedAmount),
    },
    serviceArea:
      pickString(institution, "serviceArea") ?? area ?? "upazila_wide",
  };
}

/**
 * Canonical appeal/flag enums live in `lib/domain/enums.ts` (frontend
 * values). Legacy backend spellings are normalised here so old records
 * still render with the right Bengali label instead of falling back to
 * "other":
 *   appeal reason: privacy_violation→privacy_risk,
 *                  institutional_response→institution_response
 *   appeal status: resolved→upheld
 *   flag reason:   pii_present→privacy_leak, false_info→misinformation,
 *                  spam|duplicate|inappropriate→other
 *   flag status:   pending→open, resolved→actioned
 */
const APPEAL_REASON_ALIASES: Record<string, AppealReason> = {
  privacy_violation: "privacy_risk",
  institutional_response: "institution_response",
  false_information: "incorrect_info",
  correction: "incorrect_info",
};

const FLAG_REASON_ALIASES: Record<string, FlagReason> = {
  pii_present: "privacy_leak",
  privacy: "privacy_leak",
  false_info: "misinformation",
  spam: "other",
  duplicate: "other",
  inappropriate: "other",
};

export function adaptAppeal(value: unknown): Appeal {
  const appeal: UnknownRecord = asRecord(value) ?? {};
  const reportRecord = asRecord(appeal.reportId);
  const statusRaw = pickString(appeal, "status");
  return {
    id: pickString(appeal, "id", "_id") ?? "",
    reportId:
      typeof appeal.reportId === "string"
        ? appeal.reportId
        : pickString(reportRecord, "id", "_id"),
    caseId: pickString(appeal, "caseId") ?? pickString(reportRecord, "caseId") ?? "",
    reportSlug:
      pickString(appeal, "reportSlug") ??
      pickString(reportRecord, "slug", "caseId"),
    reportTitle: pickString(appeal, "reportTitle") ?? pickString(reportRecord, "title"),
    reportCategory:
      pickString(appeal, "reportCategory") ?? pickString(reportRecord, "category"),
    institutionName:
      pickString(appeal, "institutionName") ??
      pickString(reportRecord, "institutionName"),
    reason:
      APPEAL_REASON_ALIASES[String(appeal.reason)] ??
      pickEnum<AppealReason>(appeal.reason, APPEAL_REASONS, "other"),
    detail: pickString(appeal, "detail", "description") ?? "",
    status:
      statusRaw === "resolved"
        ? "upheld"
        : pickEnum<AppealStatus>(statusRaw, APPEAL_STATUSES, "received"),
    receivedAt: toIsoString(appeal.receivedAt ?? appeal.createdAt),
    resolvedAt: toIsoString(appeal.resolvedAt ?? appeal.decidedAt) || undefined,
    contactEmail: pickString(appeal, "contactEmail", "email"),
    resolution: pickString(appeal, "resolution"),
    reportAction: pickOptionalEnum(appeal.reportAction, ["remove", "redact_review", "none"] as const),
    // Thread the backend suggestion + current report status through:
    // dropping them made the form invent a (more destructive) default.
    suggestedReportAction: pickOptionalEnum(appeal.suggestedReportAction, ["remove", "redact_review", "none"] as const),
    reportStatus:
      pickString(appeal, "reportStatus") ?? pickString(reportRecord, "status"),
    canRemoveReport:
      typeof appeal.canRemoveReport === "boolean"
        ? appeal.canRemoveReport
        : undefined,
    reportActionOptions: Array.isArray(appeal.reportActionOptions)
      ? appeal.reportActionOptions.filter(
          (option): option is "remove" | "redact_review" | "none" =>
            option === "remove" || option === "redact_review" || option === "none",
        )
      : undefined,
  };
}

export function adaptFlag(value: unknown): Flag {
  const flag: UnknownRecord = asRecord(value) ?? {};
  const reportRecord = asRecord(flag.reportId);
  return {
    id: pickString(flag, "id", "_id") ?? "",
    reportId:
      typeof flag.reportId === "string"
        ? flag.reportId
        : pickString(reportRecord, "id", "_id"),
    reportSlug:
      pickString(flag, "reportSlug") ??
      pickString(reportRecord, "slug", "caseId") ??
      "",
    // Never slice a title out of a narrative (unredacted PII risk).
    reportTitle: pickString(flag, "reportTitle") ?? pickString(reportRecord, "title") ?? "",
    reason:
      FLAG_REASON_ALIASES[String(flag.reason)] ??
      pickEnum<FlagReason>(flag.reason, FLAG_REASONS, "other"),
    detail: pickString(flag, "detail", "details", "description"),
    contactEmail: pickString(flag, "contactEmail", "email"),
    status:
      flag.status === "pending"
        ? "open"
        : flag.status === "resolved"
          ? "actioned"
          : pickEnum<FlagStatus>(flag.status, FLAG_STATUSES, "open"),
    raisedAt: toIsoString(flag.raisedAt ?? flag.createdAt),
    reportAction: pickOptionalEnum(flag.reportAction, ["remove", "redact_review", "none"] as const),
    reviewNotes: pickString(flag, "reviewNotes", "resolution"),
    suggestedReportAction: pickOptionalEnum(flag.suggestedReportAction, ["remove", "redact_review", "none"] as const),
    reportStatus:
      pickString(flag, "reportStatus") ?? pickString(reportRecord, "status"),
    canRemoveReport:
      typeof flag.canRemoveReport === "boolean" ? flag.canRemoveReport : undefined,
    reportActionOptions: Array.isArray(flag.reportActionOptions)
      ? flag.reportActionOptions.filter(
          (option): option is "remove" | "redact_review" | "none" =>
            option === "remove" || option === "redact_review" || option === "none",
        )
      : undefined,
  };
}

export function adaptStaffUser(value: unknown): StaffUser {
  const user: UnknownRecord = asRecord(value) ?? {};
  return {
    id: pickString(user, "id", "_id") ?? "",
    name: pickString(user, "name") ?? "",
    email: pickString(user, "email") ?? "",
    role: (user.role === "Admin" ? "Admin" : "Moderator") as UserRole,
    createdAt: toIsoString(user.createdAt),
    lastLoginAt: toIsoString(user.lastLoginAt) || undefined,
  };
}

export function adaptAuditLog(value: unknown): AuditLogEntry {
  const log: UnknownRecord = asRecord(value) ?? {};
  const actorRecord = asRecord(log.userId) ?? asRecord(log.actor);
  const targetRecord = asRecord(log.target);
  return {
    id: pickString(log, "id", "_id") ?? "",
    actor: {
      id: pickString(actorRecord, "id", "_id") ?? "",
      name: pickString(actorRecord, "name") ?? "সিস্টেম",
      role: (actorRecord?.role === "Admin" ? "Admin" : "Moderator") as UserRole,
    },
    // Canonical colon slug: the backend sends the dotted display slug in
    // `action` and the stored slug in `rawAction`; labels/filters are
    // keyed by the stored slug, so prefer it (dotted kept as fallback).
    action: pickString(log, "rawAction", "action") ?? "",
    target: {
      type: pickEnum(
        log.targetType ?? targetRecord?.type,
        [
          "report",
          "institution",
          "person",
          "user",
          "appeal",
          "flag",
          "evidence",
          "institution_response",
        ] as const,
        "report",
      ),
      id: pickString(log, "targetId") ?? pickString(targetRecord, "id") ?? "",
      label: pickString(targetRecord, "label"),
      caseId: pickString(targetRecord, "caseId"),
      reportId: pickString(targetRecord, "reportId"),
      slug: pickString(targetRecord, "slug"),
    },
    summary: pickString(log, "summary", "details") ?? "",
    at: toIsoString(log.at ?? log.createdAt ?? log.timestamp),
  };
}

export function adaptInstitutionCandidate(
  value: unknown,
): InstitutionCandidate | null {
  const item = asRecord(value);
  if (!item) return null;
  const name = pickString(item, "name", "institutionName", "nameBn");
  if (!name) return null;
  return {
    name,
    area: pickString(item, "area"),
    institutionId: pickString(item, "institutionId", "id", "_id"),
    slug: pickString(item, "slug", "institutionSlug"),
    reportCount: toNonNegativeInt(item.reportCount ?? item.count),
    caseIds: asArray(item.caseIds).filter(
      (entry): entry is string => typeof entry === "string",
    ),
    latestAt: toIsoString(item.latestAt ?? item.lastReportedAt) || undefined,
  };
}

export function adaptPersonCandidate(value: unknown): PersonCandidate | null {
  const item = asRecord(value);
  if (!item) return null;
  const name = pickString(item, "name", "accusedName", "fullName");
  if (!name) return null;
  return {
    name,
    designation: pickString(item, "designation", "accusedDesignation"),
    reportCount: toNonNegativeInt(item.reportCount ?? item.count),
    caseIds: asArray(item.caseIds).filter(
      (entry): entry is string => typeof entry === "string",
    ),
    latestAt: toIsoString(item.latestAt ?? item.lastReportedAt) || undefined,
  };
}
