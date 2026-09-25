import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  PublicPerson,
  PersonCandidate,
} from "@/services/_shared/types";
import { adaptPublicReport } from "@/lib/api/adapters";

type ApiPublicPerson = Omit<PublicPerson, "nameVisibility"> & {
  name?: string;
  nameVisibility: PublicPerson["nameVisibility"] | "published" | "redacted";
};

function adaptPerson(person: ApiPublicPerson): PublicPerson {
  return {
    ...person,
    fullName: person.fullName ?? person.name,
    nameVisibility:
      person.nameVisibility === "published"
        ? "approved"
        : person.nameVisibility === "redacted"
          ? "official_record"
          : person.nameVisibility,
  };
}

/**
 * People List Params
 */
export type PeopleListParams = {
  page?: number;
  limit?: number;
  visibility?: string;
  search?: string;
};

/**
 * Get list of people (Public - only published names)
 */
export async function getPeople(params: PeopleListParams = {}) {
  const response = await apiRequest<ApiListResponse<ApiPublicPerson>>("people", {
    query: params,
    tags: ["people"],
    revalidate: 60,
  });
  return { ...response, data: response.data.map(adaptPerson) };
}

export function getPersonCandidates() {
  return apiRequest<{ data: PersonCandidate[] }>("people/candidates", {
    includeSession: true,
    tags: ["person-candidates"],
    revalidate: 30,
  });
}

/**
 * Get person by slug
 */
export async function getPersonBySlug(slug: string) {
  const response = await apiRequest<ApiSuccessResponse<ApiPublicPerson>>(
    `people/${encodeURIComponent(slug)}`,
    {
      tags: ["people", `person:${slug}`],
      revalidate: 60,
    },
  );
  return {
    ...response,
    data: {
      ...adaptPerson(response.data),
      reports: (response.data.reports ?? []).map(adaptPublicReport),
    },
  };
}

/**
 * Create person (Admin only)
 */
export function createPerson<TPayload, TResult>(payload: TPayload) {
  return apiRequest<ApiSuccessResponse<TResult>>("people", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
}

/**
 * Update person visibility (Admin only)
 */
export function updatePersonVisibility<TPayload, TResult>(
  personId: string,
  payload: TPayload,
) {
  return apiRequest<ApiSuccessResponse<TResult>>(
    `people/${personId}/visibility`,
    {
      method: "PATCH",
      body: payload,
      revalidate: false,
      includeSession: true,
    },
  );
}
