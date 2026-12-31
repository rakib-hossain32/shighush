import "server-only";
import { ApiError } from "@/services/_shared/api-error";
import type { ApiQuery } from "@/services/_shared/types";

type ApiRequestOptions = Omit<RequestInit, "body" | "headers" | "method"> & {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
  query?: ApiQuery;
  revalidate?: number | false;
  tags?: string[];
  timeoutMs?: number;
  includeSession?: boolean;
};
const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * The API base URL must include the version segment: `https://…/api/v1`.
 * A bare origin is the single most common deployment mistake (every call
 * 404s), so a missing `/api/v1` suffix is appended rather than failing
 * silently. See `.env.example`.
 */
function getApiBaseUrl() {
  const raw = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!raw?.trim()) {
    throw new ApiError({
      status: 0,
      message: "সার্ভারের ঠিকানা কনফিগার করা হয়নি।",
      code: "API_BASE_URL_MISSING",
    });
  }
  const trimmed = raw.trim().replace(/\/+$/, "");
  const withVersion = trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
  return `${withVersion}/`;
}

function createUrl(path: string, query?: ApiQuery) {
  const url = new URL(path.replace(/^\//, ""), getApiBaseUrl());
  for (const [key, value] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined && item !== null && item !== "") {
        url.searchParams.append(key, String(item));
      }
    }
  }
  return url;
}

type ErrorPayload = {
  success?: boolean;
  message?: string;
  code?: string;
  details?: unknown;
  error?: { message?: string; code?: string };
};

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    headers,
    query,
    revalidate = 60,
    tags,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    includeSession = false,
    method = "GET",
    ...init
  } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const isJsonBody = body !== undefined && !(body instanceof FormData);

  const token = includeSession
    ? await (async () => {
        const { readSessionToken } = await import("@/lib/auth/session");
        return readSessionToken();
      })()
    : undefined;

  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (isJsonBody) requestHeaders.set("Content-Type", "application/json");
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);

  // Rate-limit seam: every backend call leaves from this server, so the
  // backend cannot tell visitors apart by source IP alone. When
  // TRUSTED_PROXY_SECRET is configured (server-only env, identical on
  // the backend), we prove the call came from this frontend with
  // `X-Shighush-Proxy-Secret` and forward the visitor's IP as
  // `X-Shighush-Client-IP` so the backend can rate-limit per visitor. The secret
  // is read here, in a `server-only` module, and never reaches the
  // browser. Without the secret we forward nothing extra — an
  // unauthenticated IP claim would be spoofable.
  const sharedSecret = process.env.TRUSTED_PROXY_SECRET?.trim();
  if (sharedSecret) {
    requestHeaders.set("X-Shighush-Proxy-Secret", sharedSecret);
    try {
      const { headers: requestHeaderStore } = await import("next/headers");
      const incoming = await requestHeaderStore();
      const forwarded = incoming.get("x-forwarded-for")?.split(",")[0]?.trim();
      const clientIp = forwarded || incoming.get("x-real-ip")?.trim();
      if (clientIp) requestHeaders.set("X-Shighush-Client-IP", clientIp);
    } catch {
      // Outside a request scope (build/prerender) there is no visitor IP.
    }
  }

  try {
    const response = await fetch(createUrl(path, query), {
      ...init,
      method,
      signal: controller.signal,
      body:
        body === undefined ? undefined : isJsonBody ? JSON.stringify(body) : (body as BodyInit),
      headers: requestHeaders,
      next:
        method === "GET" && revalidate !== false ? { revalidate, tags } : undefined,
      cache: method === "GET" ? init.cache : "no-store",
    });

    if (response.status === 204) return undefined as T;

    const payload = (await readJson(response)) as ErrorPayload | undefined;

    // Contract error shape: { success:false, message (Bengali), code }.
    // A `success:false` body is an error even if the status line says 200.
    if (!response.ok || payload?.success === false) {
      const retryAfterRaw = response.headers.get("retry-after");
      const retryAfterSeconds = retryAfterRaw
        ? Number.parseInt(retryAfterRaw, 10)
        : Number.NaN;
      throw new ApiError({
        status: response.ok ? 502 : response.status,
        message:
          payload?.message ??
          payload?.error?.message ??
          "অনুরোধটি সম্পন্ন করা যায়নি।",
        code: payload?.code ?? payload?.error?.code,
        details: payload?.details,
        retryAfterSeconds:
          Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
            ? retryAfterSeconds
            : undefined,
      });
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError({
        status: 408,
        message: "সার্ভার থেকে উত্তর পেতে সময় শেষ হয়েছে।",
        code: "API_TIMEOUT",
      });
    }
    throw new ApiError({
      status: 0,
      message: "সার্ভারের সঙ্গে সংযোগ করা যায়নি।",
      code: "API_UNREACHABLE",
    });
  } finally {
    clearTimeout(timeout);
  }
}
