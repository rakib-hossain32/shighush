/**
 * Public surface of the API client layer — the single canonical
 * frontend↔backend seam. Every backend call goes through
 * `services/_shared/server-api-client.ts` (server-only); there is no
 * second API client.
 */

export { ApiError, isApiError } from "@/services/_shared/api-error";
export {
  loginRequest,
  changePassword,
  type AuthSessionResult,
} from "@/services/auth/auth.service";

// Reports
export {
  getInstitutionBySlug,
  getInstitutions,
  getAdminInstitutions,
  getInstitutionCandidates,
  linkInstitutionCandidate,
  dismissInstitutionCandidate,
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
  setInstitutionResponseVisibility,
  type CaseTrackResult,
  type InstitutionResponsePayload,
} from "@/services/reports/reports.service";

// Statistics — public (published aggregates) and staff scopes are separate
// functions so a public caller cannot request the staff-only view.
export {
  getPublicStatistics,
  getAdminStatistics,
  getAreaStatistics,
  isStatisticsPeriod,
  STATISTICS_PERIODS,
  type StatisticsPeriod,
  type AreaStatistic,
  type AreaStatistics,
  type AreaStatisticsParams,
} from "@/services/statistics/statistics.service";

// Admin
export {
  getDashboardStats,
  getCurrentStaffUser,
  getUsers,
  createUser,
  updateUserRole,
  updateUserActive,
  getAuditLogs,
  getModerationQueue,
  getModerationReport,
  updateReportStatus,
  sendReporterMessage,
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

// People — public list and staff registry are separate functions, like
// statistics, so a public caller cannot request the staff view.
export {
  getPeople,
  getAdminPeople,
  getPersonBySlug,
  createPerson,
  updatePersonVisibility,
  getPersonCandidates,
  linkPersonCandidate,
  dismissPersonCandidate,
  type PeopleListParams,
  type PublicPeopleListParams,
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
