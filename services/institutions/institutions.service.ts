import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import { adaptInstitution, adaptPublicReport } from "@/lib/api/adapters";
import type { ApiListResponse, ApiSuccessResponse, Institution, InstitutionCandidate, InstitutionListParams, InstitutionMention, PublicReport } from "@/services/_shared/types";
export async function getInstitutions(params: InstitutionListParams = {}) {
  const response = await apiRequest<ApiListResponse<Institution>>("institutions", { query: params, tags: ["institutions"], revalidate: 300 });
  return { ...response, data: response.data.map(adaptInstitution) };
}
export async function getInstitutionBySlug(slug: string) {
  const response = await apiRequest<ApiSuccessResponse<Institution> & { data: Institution & { recentReports?: PublicReport[] } }>(`institutions/${encodeURIComponent(slug)}`, { tags: ["institutions", `institution:${slug}`], revalidate: 300 });
  return { ...response, data: { ...adaptInstitution(response.data), recentReports: (response.data.recentReports ?? []).map(adaptPublicReport) } };
}
export function getInstitutionCandidates() { return apiRequest<{ data: InstitutionCandidate[] }>("institutions/candidates", { includeSession: true, tags: ["institution-candidates"], revalidate: 30 }); }
export function getInstitutionMentions() { return apiRequest<{ data: InstitutionMention[] }>("institutions/mentions", { tags: ["institution-mentions"], revalidate: 60 }); }
