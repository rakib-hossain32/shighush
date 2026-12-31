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
import { parseMetrics } from "@/services/_shared/metrics";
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
  const reportsRaw = Array.isArray(person.reports) ? person.reports : [];
  // Institution arrives as a populated object (`institution` or a
  // populated `institutionId`), as flat name/slug fields, or as a plain
  // name string — accept all, since the card/detail are designed around
  // showing it and the old single-shape read silently dropped it.
  const institutionRecord =
    asRecord(person.institution) ?? asRecord(person.institutionId);
  const institutionName =
    pickString(institutionRecord, "nameBn", "name") ??
    pickString(person, "institutionName") ??
    (typeof person.institution === "string" && person.institution.trim() !== ""
      ? person.institution
      : undefined);
  const institution = institutionName
    ? {
        id:
          pickString(institutionRecord, "id", "_id") ??
          (typeof person.institutionId === "string" ? person.institutionId : ""),
        nameBn: institutionName,
        slug:
          pickString(institutionRecord, "slug") ??
          pickString(person, "institutionSlug") ??
          "",
        nameEn: pickString(institutionRecord, "nameEn"),
        area:
          pickString(institutionRecord, "area") ??
          pickString(asRecord(institutionRecord?.location), "area"),
      }
    : undefined;

  return {
    id: pickString(person, "id", "_id") ?? "",
    slug: pickString(person, "slug") ?? "",
    fullName: nameVisible ? pickString(person, "fullName", "name") : undefined,
    nameVisibility,
    designation: nameVisible
      ? pickString(person, "designation", "title", "position")
      : undefined,
    institution,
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
    metrics: parseMetrics(person),
    institutionsInvolved: Array.isArray(person.institutionsInvolved)
      ? person.institutionsInvolved
          .map((entry) => {
            const item = asRecord(entry);
            const name = pickString(item, "name", "nameBn");
            return item && name
              ? {
                  name,
                  slug: pickString(item, "slug"),
                  linked: item.linked === true,
                  count: toNonNegativeInt(item.count),
                }
              : null;
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)
      : undefined,
    areasInvolved: Array.isArray(person.areasInvolved)
      ? person.areasInvolved
          .map((entry) => {
            const item = asRecord(entry);
            const area = pickString(item, "area");
            return item && area
              ? { area, count: toNonNegativeInt(item.count) }
              : null;
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)
      : undefined,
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
  page?: number;
  limit?: number;
} = {}): Promise<ApiListResponse<PersonCandidate>> {
  const payload = await apiRequest<unknown>("people/candidates", {
    query: params,
    includeSession: true,
    tags: ["person-candidates"],
    revalidate: false,
    cache: "no-store",
  });
  const { items, meta } = parseListEnvelope(payload, ["candidates", "people"]);
  return {
    success: true,
    data: items
      .map(adaptPersonCandidate)
      .filter((item): item is PersonCandidate => item !== null),
    meta,
  };
}

/** Merge a candidate name variant into an existing person record. */
export async function linkPersonCandidate(payload: {
  name: string;
  designation?: string;
  personId: string;
}): Promise<{ linkedReports: number; personName?: string }> {
  const response = await apiRequest<unknown>("people/candidates/link", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
  const record = parseDataRecord(response) ?? {};
  return {
    linkedReports:
      typeof record.linkedReports === "number" ? record.linkedReports : 0,
    personName: pickString(record, "personName"),
  };
}

/** Dismiss a junk candidate name so it leaves the queue permanently. */
export async function dismissPersonCandidate(payload: {
  name: string;
  designation?: string;
}): Promise<void> {
  await apiRequest<unknown>("people/candidates/dismiss", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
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
  options: { publishAttested?: boolean } = {},
): Promise<ApiSuccessResponse<PublicPerson>> {
  const response = await apiRequest<unknown>(
    `people/${encodeURIComponent(personId)}/visibility`,
    {
      method: "PATCH",
      // Backend enforces attestation for public transitions
      // (PERSON_PUBLISH_ATTESTATION_REQUIRED) — the dialog checkbox
      // must reach the wire, not stop at the UI.
      body: {
        nameVisibility,
        visibility: nameVisibility,
        ...(nameVisibility !== "hidden"
          ? { publishAttested: options.publishAttested === true }
          : {}),
      },
      revalidate: false,
      includeSession: true,
    },
  );
  return {
    success: true,
    data: adaptPerson(parseDataRecord(response), { staff: true }),
  };
}
