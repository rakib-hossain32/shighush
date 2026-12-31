/**
 * API response contract. Mirrors the Express API in WEBSITE_DOCUMENTATION_BN.md §10–§11.
 *
 * Every enum-shaped field imports its type from `@/lib/domain/enums` — this file must
 * never re-declare a union inline. That duplication is what previously let
 * `lib/report-data.ts` drift into Bengali string literals while this file used English
 * slugs, leaving the codebase with two incompatible `PublicReport` types.
 *
 * Client-safe (types only, plus the enum re-exports).
 */

import type {
  AppealReason,
  AppealStatus,
  DatePrecision,
  EvidenceType,
  EvidenceVisibility,
  FlagReason,
  InstitutionCategory,
  InstitutionType,
  MoneyType,
  NameVisibility,
  OfficeLevel,
  ReportCategory,
  ReportSort,
  ReportStatus,
  UserRole,
  VerificationLevel,
  VirusScanState,
} from "@/lib/domain/enums";

/**
 * Re-exported so a component can take every type it needs from one import.
 * These are aliases of the `@/lib/domain/enums` definitions, never redeclarations.
 */
export type {
  AppealReason,
  AppealStatus,
  DatePrecision,
  EvidenceType,
  EvidenceVisibility,
  FlagReason,
  InstitutionCategory,
  InstitutionType,
  MoneyType,
  NameVisibility,
  OfficeLevel,
  ReportCategory,
  ReportSort,
  ReportStatus,
  Tone,
  UserRole,
  VerificationLevel,
  VirusScanState,
} from "@/lib/domain/enums";

/* ------------------------------------------------------------------ *
 * Transport primitives
 * ------------------------------------------------------------------ */

export type ApiQueryValue = string | number | boolean | null | undefined;
export type ApiQuery = Record<string, ApiQueryValue | ApiQueryValue[] | readonly ApiQueryValue[]>;

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

/** Canonical backend envelope: { success:true, data, meta? } / { success:false, message, code }. */
export type ApiListResponse<T> = {
  success?: boolean;
  data: T[];
  meta: PaginationMeta;
};
export type ApiSuccessResponse<T> = {
  success?: boolean;
  message?: string;
  data: T;
};

/** Location, capped at union granularity — see the §12 note in `lib/domain/geo.ts`. */
export type ApiLocation = {
  division?: string;
  district?: string;
  upazila?: string;
  /** Union or municipality slug from `AREAS`. */
  area?: string;
  officeName?: string;
};

export type IncidentDate = {
  from?: string;
  to?: string;
  precision?: DatePrecision;
};

export type ReportedMoney = {
  amount?: number;
  currency?: string;
  type?: MoneyType;
  /** Gazetted fee, when known — the gap is the story. */
  officialFee?: number;
};

/* ------------------------------------------------------------------ *
 * Query params
 * ------------------------------------------------------------------ */

export type ReportListParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: ReportCategory | ReportCategory[];
  institution?: string;
  area?: string | string[];
  verificationLevel?: VerificationLevel | VerificationLevel[];
  sort?: ReportSort;
};

export type InstitutionListParams = {
  page?: number;
  limit?: number;
  search?: string;
  type?: InstitutionType;
  group?: "union_parishad" | "government_office" | "healthcare" | "education" | "other";
  category?: InstitutionCategory | InstitutionCategory[];
  area?: string | string[];
  /** Admin registry only; backend honours it for Admins. */
  status?: "active" | "archived" | "all";
};

/** Staff-only. Adds the internal statuses and the PII filter. */
export type ModerationListParams = {
  view?: "all" | "active" | "completed";
  assignment?: "all" | "mine" | "unassigned";
  page?: number;
  limit?: number;
  search?: string;
  status?: ReportStatus | ReportStatus[] | readonly ReportStatus[];
  category?: ReportCategory | ReportCategory[] | readonly ReportCategory[];
  area?: string | string[];
  flaggedOnly?: boolean;
  sort?: ReportSort;
};

/* ------------------------------------------------------------------ *
 * Public read models
 * ------------------------------------------------------------------ */

export type EvidenceSummary = {
  id: string;
  type: EvidenceType;
  /** Moderator-written caption. Never the original filename (§15). */
  title: string;
  detail?: string;
  visibility: EvidenceVisibility;
  /**
   * Staff verification, independent of visibility: evidence can be
   * verified-but-private, and hiding public evidence keeps this true.
   * Absent means the backend did not say — never render as verified.
   */
  verified?: boolean;
  /** A real metadata-stripped public derivative exists (staff payloads). */
  hasRedactedCopy?: boolean;
  mimeType?: string;
  /** Present only when `visibility === "redacted_public"`. */
  publicPath?: string;
  /** Authenticated moderation response only. */
  reviewPath?: string;
  metadataRemovedAt?: string;
};

export type InstitutionRef = {
  id: string;
  nameBn: string;
  slug: string;
  nameEn?: string;
  /** Area slug of the institution, when the backend sends it. */
  area?: string;
};

/**
 * A published report as a visitor sees it.
 *
 * There is intentionally no reporter field of any kind on this type — not an id,
 * not a hash. If it cannot be represented here, it cannot leak from a page (§15).
 */
export type PublicReport = {
  id: string;
  /** Numeric id behind the `শি-০০৪২` display form; render via `formatCaseId`. */
  publicId: number;
  slug: string;
  title: string;
  summary: string;
  narrative?: string;
  category: ReportCategory;
  status: ReportStatus;
  verificationLevel: VerificationLevel;
  institution: InstitutionRef;
  /** Fallback field when institution is not populated */
  institutionName?: string;
  /** True when the reporter explicitly could not identify the institution. */
  institutionNameUnknown?: boolean;
  /** Only linked after the public disclosure workflow approves a person record. */
  reportedPerson?: {
    slug?: string;
    name?: string;
    designation?: string;
  };
  location: ApiLocation;
  incidentDate?: IncidentDate;
  money?: ReportedMoney;
  evidence: EvidenceSummary[];
  /** Count of publicly visible (redacted) evidence; list payloads carry the
   * count even when the evidence array itself is empty. */
  publicEvidenceCount?: number;
  /** Published institution responses on this report, when sent. */
  responseCount?: number;
  /** Institution's right-to-reply, kept separate from the report body (§16.7). */
  responses?: InstitutionResponse[];
  timeline?: ReportTimelineEntry[];
  publishedAt: string;
  updatedAt: string;
};

/**
 * Institution-response visibility (backend `status` on
 * `PATCH institution-responses/:id`). Staff payloads carry it; public
 * payloads omit it because only `published` responses are ever sent
 * publicly — so an absent `status` must not be read as `hidden`.
 */
export type InstitutionResponseStatus = "published" | "hidden";

export type InstitutionResponse = {
  id: string;
  institutionId: string;
  /** Registry slug when the response is linked to a canonical institution. */
  institutionSlug?: string;
  institutionName?: string;
  reportId?: string;
  /** Link targets for the report this response answers, when sent. */
  reportSlug?: string;
  reportTitle?: string;
  caseId?: string;
  body: string;
  respondedAt: string;
  /** Whether the responder's authority to speak for the institution was verified. */
  verified: boolean;
  /** Staff-only hide/publish state; absent on public payloads (see above). */
  status?: InstitutionResponseStatus;
};

export type ReportTimelineEntry = {
  id: string;
  status: ReportStatus;
  /** Raw backend event kind (e.g. "institution_response"), when sent. */
  kind?: string;
  /** Backend-provided Bengali label for the event, when sent. */
  label?: string;
  note?: string;
  at: string;
};

/**
 * Money mentioned in published reports, split by what the reporter said
 * happened to it. Every field is optional: absent means the backend did
 * not send that aggregate — the UI must say so, never render a zero.
 */
export type MoneyBreakdown = {
  /** Sum where money was demanded (moneyType=requested). */
  requested?: number;
  /** Sum where money was actually handed over (moneyType=paid). */
  paid?: number;
  /** Sum where the reporter did not say which. */
  unknown?: number;
  total?: number;
  /** Median mentioned amount across reports that mention money. */
  median?: number;
  /** Mean over money-mentioning reports only. */
  average?: number;
  max?: number;
  officialFeeTotal?: number;
  /** Sum of (mentioned − official fee) where both are stated. */
  excessOverOfficialFee?: number;
  /** How many reports mention a money amount at all. */
  moneyReports?: number;
};

export type InstitutionMetrics = {
  /**
   * All counts/rates are optional. `undefined` = aggregate not sent by
   * the backend (render "—" / honest empty state); an explicit `0` is a
   * real measured zero. Adapters must never fabricate zeroes here.
   */
  totalReports?: number;
  publishedReports?: number;
  resolvedReports?: number;
  /** Last 90 days (§8). */
  recentReports?: number;
  /** 0–1. Render with `formatBnPercent`. */
  evidenceRate?: number;
  /** 0–1. Share of reports the institution has replied to. */
  responseRate?: number;
  evidenceCount?: number;
  responseCount?: number;
  verifiedReportCount?: number;
  byCategory?: Array<{ category: ReportCategory; count: number }>;
  byStatus?: Array<{ status: ReportStatus; count: number }>;
  byVerification?: Array<{ level: VerificationLevel; count: number }>;
  money?: MoneyBreakdown;
  /**
   * §8 weighted total. Present but NOT a corruption ranking — the doc forbids
   * presenting it as one, and `servicePopulation` is unavailable, so no rate is derived.
   */
  weightedReports?: number;
  lastUpdatedAt?: string;
  firstPublishedAt?: string;
  lastPublishedAt?: string;
  reportedAmount?: number;
  trend?: Array<{ period: string; count: number }>;
};

/** Same aggregate shape for a published person record. */
export type PersonMetrics = InstitutionMetrics;

export type Institution = {
  serviceArea: string;
  id: string;
  nameBn: string;
  nameEn?: string;
  slug: string;
  type: InstitutionType;
  /** Original registry type, retained for directory grouping (e.g. union_parishad). */
  organizationKind?: string;
  directoryGroup?: "union_parishad" | "government_office" | "healthcare" | "education" | "other";
  source?: "registry" | "reported_name";
  category: InstitutionCategory;
  officeLevel: OfficeLevel;
  parentInstitutionSlug?: string;
  location: ApiLocation & { addressPublic?: string };
  description?: string;
  website?: string;
  status: "active" | "archived";
  metrics?: InstitutionMetrics;
};

export type InstitutionCandidate = {
  name: string;
  area?: string;
  /** Present when the candidate already matches a registry institution. */
  institutionId?: string;
  slug?: string;
  reportCount: number;
  caseIds: string[];
  latestAt?: string;
};

export type InstitutionMention = InstitutionCandidate;

/** §7 — a person record exists only where the disclosure threshold is met. */
export type PublicPerson = {
  id: string;
  slug: string;
  /** Absent unless `nameVisibility !== "hidden"`. */
  fullName?: string;
  nameVisibility: NameVisibility;
  designation?: string;
  institution?: InstitutionRef;
  publicNote?: string;
  sourceLinks: string[];
  reportCount: number;
  reports?: PublicReport[];
  /** Published-report aggregates; absent fields were not sent. */
  metrics?: PersonMetrics;
  /** Institutions the matched reports involve (detail only). */
  institutionsInvolved?: Array<{
    name: string;
    slug?: string;
    linked: boolean;
    count: number;
  }>;
  areasInvolved?: Array<{ area: string; count: number }>;
};

export type PersonCandidate = {
  name: string;
  designation?: string;
  reportCount: number;
  caseIds: string[];
  latestAt?: string;
};

/** Backend money-scope metadata: render `label` beside every money figure. */
export type MoneyScope = {
  scope?: "all" | "published";
  label: string;
  includesUnpublished?: boolean;
  includesRejectedOrRemoved?: boolean;
  verifiedOnly?: boolean;
};

export type Statistics = {
  /** Scope every money figure belongs to (backend `moneyScope`). */
  moneyScope?: MoneyScope;
  totals: {
    reports: number;
    /** Institutions mentioned by reports in the period (backend contract). */
    institutions: number;
    /** Same as `institutions`, named explicitly when the backend sends it. */
    institutionsWithReports?: number;
    /** Registry size (all non-archived institutions), period-independent. */
    registryInstitutions?: number;
    evidenceAttachedReports: number;
    reportedAmountBdt?: number;
    /** Backend label for reportedAmountBdt's scope, when sent. */
    moneyScopeLabel?: string;
    /** Money split by type + denominator/median, when the backend sends them. */
    money?: MoneyBreakdown;
    /** Published person records, when sent. */
    people?: number;
    /** Published institution responses in the period, when sent. */
    responses?: number;
  };
  byCategory: Array<{
    category: ReportCategory;
    count: number;
    totalAmount?: number;
  }>;
  byVerification: Array<{ level: VerificationLevel; count: number }>;
  byStatus?: Array<{ status: ReportStatus; count: number }>;
  byArea: Array<{
    area: string;
    count: number;
    topCategory?: ReportCategory;
    totalAmount?: number;
    verifiedCount?: number;
  }>;
  byInstitution?: Array<{
    name: string;
    slug?: string;
    count: number;
    totalAmount?: number;
  }>;
  byAccused?: Array<{
    name: string;
    designation: string;
    institution?: string;
    count: number;
    totalAmount?: number;
    category?: string;
  }>;
  byService?: Array<{ service: string; count: number; totalAmount?: number }>;
  trend: Array<{ period: string; count: number }>;
  /** Bucket size the backend used for `trend` (e.g. "day" | "month"), when echoed. */
  trendGranularity?: string;
  generatedAt: string;
  /** Echoed back so a chart can state the window it is describing. */
  period?: string;
};

/* ------------------------------------------------------------------ *
 * Private case tracking (§12.4)
 * ------------------------------------------------------------------ */

export type CaseStatus = {
  publicId: number;
  status: ReportStatus;
  timeline: ReportTimelineEntry[];
  /** Moderator ↔ reporter messages, when the anonymous inbox is enabled. */
  messages: Array<{
    id: string;
    from: "moderator" | "reporter";
    body: string;
    at: string;
  }>;
  slug?: string;
};

/** Returned once, at submission time, and never retrievable again (§12.4). */
export type ReportSubmitResult = {
  publicId: number;
  caseId: string;
  secretToken: string;
};

/* ------------------------------------------------------------------ *
 * Staff read models
 * ------------------------------------------------------------------ */

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /**
   * Whether the staff account can still sign in (`PATCH
   * admin/users/:id/active`). The service layer always populates it
   * (backend semantics: anything but explicit `false` is active);
   * treat an absent value as active for safety with older payloads.
   */
  isActive?: boolean;
  createdAt: string;
  lastLoginAt?: string;
};

/**
 * A report inside the moderation queue. Carries the private fields a moderator needs
 * and a visitor must never receive, so the two shapes stay distinguishable by type.
 */
/** One reporter-facing inbox message (staff view of the track thread). */
export type ReporterMessage = {
  id: string;
  from: "moderator" | "reporter";
  body: string;
  /** needs_info | status_decision | moderator_message | reporter_reply | appeal_decision */
  kind: string;
  at: string;
};

export type ModerationReport = PublicReport & {
  /** Submitted narrative before redaction. */
  rawNarrative: string;
  /**
   * Saved redacted/current narrative, only when it actually differs
   * from the raw submission. Undefined means no redaction has been
   * saved yet — editors must start blank, never prefilled with raw.
   */
  redactedNarrative?: string;
  /**
   * Reporter opted into the anonymous inbox for general staff
   * contact. When false, standalone messages are blocked; a
   * needs_info/reject/remove decision message is still recorded and
   * visible on the reporter's tracking page.
   */
  enableAnonymousInbox: boolean;
  /** Reporter-facing thread, oldest first. Internal notes stay separate. */
  reporterMessages: ReporterMessage[];
  /** PII labels detected in `rawNarrative` — see `lib/domain/pii.ts`. */
  piiFindings: string[];
  accused?: Array<{ nameSubmitted?: string; designationSubmitted?: string }>;
  moderatorNotes: Array<{
    id: string;
    author: string;
    body: string;
    at: string;
  }>;
  redactionNotes?: string;
  submittedAt: string;
  /** Set once a moderator takes the item, to avoid two people reviewing one report. */
  assignedTo?: { id: string; name: string };
  /**
   * Whether the backend included internal fields (PII findings, assignment)
   * for this viewer. A Moderator reading another moderator's published
   * report gets neither — absence means "not visible to you", never
   * "unassigned" or "no PII risk". Render unknown, not a false assurance.
   * Optional so hand-built fixtures stay valid; adapters always set it.
   */
  internalVisible?: boolean;
};

export type Appeal = {
  id: string;
  reportId?: string;
  caseId: string;
  reportSlug?: string;
  reportTitle?: string;
  reportCategory?: string;
  institutionName?: string;
  reason: AppealReason;
  detail: string;
  status: AppealStatus;
  receivedAt: string;
  resolvedAt?: string;
  contactEmail?: string;
  resolution?: string;
  /** What an upheld appeal did to the report (backend-applied). */
  reportAction?: "remove" | "redact_review" | "none";
  /**
   * Backend-suggested (never auto-applied) report effect for an upheld
   * appeal. The decision form preselects this; staff must still confirm.
   */
  suggestedReportAction?: "remove" | "redact_review" | "none";
  /** Current report status, so staff see the effect before deciding. */
  reportStatus?: string;
  /** False for Moderators: `remove` is Admin-only, hide + never preselect it. */
  canRemoveReport?: boolean;
  reportActionOptions?: Array<"remove" | "redact_review" | "none">;
};

export type Flag = {
  id: string;
  reportId?: string;
  reportSlug: string;
  reportTitle: string;
  reason: FlagReason;
  detail?: string;
  contactEmail?: string;
  status: "open" | "reviewed" | "actioned" | "dismissed";
  raisedAt: string;
  /** What an actioned flag did to the report (backend-applied). */
  reportAction?: "remove" | "redact_review" | "none";
  reviewNotes?: string;
  suggestedReportAction?: "remove" | "redact_review" | "none";
  reportStatus?: string;
  /** False for Moderators: `remove` is Admin-only, hide + never preselect it. */
  canRemoveReport?: boolean;
  reportActionOptions?: Array<"remove" | "redact_review" | "none">;
};

/** §10 `auditLogs` — append-only. Every staff decision lands here. */
export type AuditLogEntry = {
  id: string;
  actor: { id: string; name: string; role: UserRole };
  /** Canonical stored colon slug (e.g. "report:moderate:publish"). */
  action: string;
  target: {
    type:
      | "report"
      | "institution"
      | "person"
      | "user"
      | "appeal"
      | "flag"
      | "evidence"
      | "institution_response";
    id: string;
    /** Human identity (কেস ID / প্রতিষ্ঠান বা ব্যক্তির নাম / স্টাফের নাম); never a Mongo ID. */
    label?: string;
    caseId?: string;
    /** Parent report for evidence/response/appeal/flag targets. */
    reportId?: string;
    slug?: string;
  };
  summary: string;
  at: string;
};

export type EvidenceRecord = EvidenceSummary & {
  reportSlug: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  virusScan: VirusScanState;
  reviewedAt?: string;
};

/* ------------------------------------------------------------------ *
 * Dashboard metrics
 * ------------------------------------------------------------------ */

export type OverviewMetric = {
  key: string;
  label: string;
  value: number;
  delta: number | null;
  lowerIsBetter: boolean;
  footnote: string;
  href?: string;
};
