import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import {
  asRecord,
  parseDataRecord,
  parseListEnvelope,
  pickString,
  toNonNegativeInt,
} from "@/services/_shared/envelope";
import { adaptPersonCandidate, adaptPublicReport } from "@/lib/api/adapters";
import { PUBLIC_REPORT_STATUSES, type NameVisibility } from "@/lib/domain/enums";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  PersonCandidate,
  PublicPerson,
} from "@/services/_shared/types";

/**
 * Person records are the most legally sensitive surface in the product.
 * Adaptation is fail-closed: unless the backend explicitly marks the name
 * visibility as approved/official-record, the name (and designation) are
 * stripped here, before any page or metadata can render them.
 */
function adaptPerson(value: unknown, options: { staff?: boolean } = {}): PublicPerson {
  const person = asRecord(value) ?? {};
  const rawVisibility = pickString(person, "nameVisibility", "visibility");
  const nameVisibility: NameVisibility =
    rawVisibility === "approved" || rawVisibility === "published"
      ? "approved"
      : rawVisibility === "official_record" || rawVisibility === "redacted"
        ? "official_record"
        : "hidden";
  // Public adaptation is fail-closed; the staff registry view may show
  // the recorded name because it never leaves the authenticated admin.
  const nameVisible = options.staff === true || nameVisibility !== "hidden";
  const institution = asRecord(person.institution);
  const reportsRaw = Array.isArray(person.reports) ? person.reports : [];

  return {
    id: pickString(person, "id", "_id") ?? "",
    slug: pickString(person, "slug") ?? "",
    fullName: nameVisible ? pickString(person, "fullName", "name") : undefined,
    nameVisibility,
    designation: nameVisible ? pickString(person, "designation") : undefined,
    institution: institution
      ? {
          id: pickString(institution, "id", "_id") ?? "",
          nameBn: pickString(institution, "nameBn", "name") ?? "",
          slug: pickString(institution, "slug") ?? "",
        }
      : undefined,
    publicNote: nameVisible ? pickString(person, "publicNote") : undefined,
    sourceLinks: Array.isArray(person.sourceLinks)
      ? person.sourceLinks.filter(
          (link): link is string =>
            typeof link === "string" && /^https:\/\//.test(link),
        )
      : [],
    reportCount: toNonNegativeInt(person.reportCount, reportsRaw.length),
    reports: reportsRaw
      .map(adaptPublicReport)
      .filter((report) =>
        (PUBLIC_REPORT_STATUSES as readonly string[]).includes(report.status),
      ),
  };
}

export type PeopleListParams = {
  page?: number;
  limit?: number;
  /**
   * Frontend vocabulary (`approved` / `official_record`) or the backend's
   * storage spelling (`published` / `redacted`) — normalised to the storage
   * spelling before the request, which is all the list endpoint accepts.
   */
  visibility?: NameVisibility | "published" | "redacted";
  search?: string;
};

/**
 * Public people list params. Deliberately no `visibility`: the backend
 * forces published-only for non-admin callers, so offering the filter here
 * would promise something the public endpoint cannot do.
 */
export type PublicPeopleListParams = {
  page?: number;
  limit?: number;
  search?: string;
};

export async function getPersonCandidates(params: {
  search?: string;
  limit?: number;
} = {}): Promise<{ data: PersonCandidate[] }> {
  const payload = await apiRequest<unknown>("people/candidates", {
    query: params,
    includeSession: true,
    tags: ["person-candidates"],
    revalidate: false,
    cache: "no-store",
  });
  const { items } = parseListEnvelope(payload, ["candidates", "people"]);
  return {
    data: items
      .map(adaptPersonCandidate)
      .filter((item): item is PersonCandidate => item !== null),
  };
}

export async function getPersonBySlug(
  slug: string,
): Promise<ApiSuccessResponse<PublicPerson>> {
  const payload = await apiRequest<unknown>(
    `people/${encodeURIComponent(slug)}`,
    { tags: ["people", `person:${slug}`], revalidate: 60 },
  );
  return { success: true, data: adaptPerson(parseDataRecord(payload)) };
}

/**
 * Public people list — published records only (enforced by the backend for
 * non-admin callers and re-enforced fail-closed by `adaptPerson` here).
 * No session is sent, so this can never widen into the staff registry view.
 */
export async function getPeople(
  params: PublicPeopleListParams = {},
): Promise<ApiListResponse<PublicPerson>> {
  const payload = await apiRequest<unknown>("people", {
    query: params,
    tags: ["people"],
    revalidate: 60,
  });
  const { items, meta } = parseListEnvelope(payload, ["people"]);
  return {
    success: true,
    data: items.map((item) => adaptPerson(item)),
    meta,
  };
}

/** Staff registry list — includes hidden records, session required. */
export async function getAdminPeople(
  params: PeopleListParams = {},
): Promise<ApiListResponse<PublicPerson>> {
  const { visibility, ...rest } = params;
  const payload = await apiRequest<unknown>("people", {
    query: {
      ...rest,
      // The list endpoint only accepts the storage spelling; the frontend
      // vocabulary would be silently ignored (unfiltered list) otherwise.
      visibility:
        visibility === "approved"
          ? "published"
          : visibility === "official_record"
            ? "redacted"
            : visibility,
    },
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const { items, meta } = parseListEnvelope(payload, ["people"]);
  return {
    success: true,
    data: items.map((item) => adaptPerson(item, { staff: true })),
    meta,
  };
}

export type PersonWritePayload = {
  fullName: string;
  designation?: string;
  institutionId?: string;
  institutionSlug?: string;
  nameVisibility?: NameVisibility;
  publicNote?: string;
};

export async function createPerson(
  payload: PersonWritePayload,
): Promise<ApiSuccessResponse<PublicPerson>> {
  const response = await apiRequest<unknown>("people", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
  return {
    success: true,
    data: adaptPerson(parseDataRecord(response), { staff: true }),
  };
}

export async function updatePersonVisibility(
  personId: string,
  nameVisibility: NameVisibility,
): Promise<ApiSuccessResponse<PublicPerson>> {
  const response = await apiRequest<unknown>(
    `people/${encodeURIComponent(personId)}/visibility`,
    {
      method: "PATCH",
      body: { nameVisibility, visibility: nameVisibility },
      revalidate: false,
      includeSession: true,
    },
  );
  return {
    success: true,
    data: adaptPerson(parseDataRecord(response), { staff: true }),
  };
}
