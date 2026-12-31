/**
 * Public surface of the API client layer — the single canonical
 * frontend↔backend seam. Every backend call goes through
 * `services/_shared/server-api-client.ts` (server-only); there is no
 * second API client.
 */

export { ApiError, isApiError } from "@/services/_shared/api-error";
export { loginRequest } from "@/services/auth/auth.service";

// Reports
export {
  getInstitutionBySlug,
  getInstitutions,
  getAdminInstitutions,
  getInstitutionCandidates,
  getInstitutionMentions,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  type InstitutionDetail,
  type InstitutionWritePayload,
} from "@/services/institutions/institutions.service";

// Reports
export {
  getReportBySlug,
  getReports,
  submitReport,
  getReportByCase,
  createInstitutionResponse,
  type CaseTrackResult,
  type InstitutionResponsePayload,
} from "@/services/reports/reports.service";

// Statistics — public (published aggregates) and staff scopes are separate
// functions so a public caller cannot request the staff-only view.
export {
  getPublicStatistics,
  getAdminStatistics,
  isStatisticsPeriod,
  STATISTICS_PERIODS,
  type StatisticsPeriod,
} from "@/services/statistics/statistics.service";

// Admin
export {
  getDashboardStats,
  getCurrentStaffUser,
  getUsers,
  createUser,
  updateUserRole,
  getAuditLogs,
  getModerationQueue,
  getModerationReport,
  updateReportStatus,
  assignReport,
  redactReport,
  type DashboardMetric,
  type DashboardStats,
  type UserListParams,
  type AuditLogListParams,
} from "@/services/admin/admin.service";

// Appeals
export {
  getAppeals,
  getAppealById,
  submitAppeal,
  updateAppealStatus,
  type AppealListParams,
  type AppealSubmitPayload,
} from "@/services/appeals/appeals.service";

// Flags
export {
  getFlags,
  submitFlag,
  updateFlagStatus,
  type FlagListParams,
  type FlagSubmitPayload,
} from "@/services/flags/flags.service";

// People
export {
  getAdminPeople,
  getPersonBySlug,
  createPerson,
  updatePersonVisibility,
  getPersonCandidates,
  type PeopleListParams,
  type PersonWritePayload,
} from "@/services/people/people.service";

// Evidence
export {
  getReportEvidence,
  uploadEvidence,
  verifyEvidence,
  deleteEvidence,
  type EvidenceVerifyPayload,
} from "@/services/evidence/evidence.service";

// Types
export type * from "@/services/_shared/types";
