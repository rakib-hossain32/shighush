import { readSessionToken } from "@/lib/auth/session";

/**
 * Controlled evidence download proxy.
 *
 * Evidence files live on the backend, which authorises every download
 * (staff JWT, reporter token, or moderator-approved redacted_public).
 * The browser cannot call the backend directly with the httpOnly
 * session cookie, so this same-site route forwards the request with
 * the session token and streams the file back. The id is validated as
 * an ObjectId and the backend base comes only from server env, so
 * this cannot be turned into an SSRF/open-proxy.
 */
export const dynamic = "force-dynamic";

function apiBaseUrl(): string | null {
  const raw = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!raw?.trim()) return null;
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) {
    return new Response("প্রমাণ পাওয়া যায়নি।", { status: 404 });
  }
  const base = apiBaseUrl();
  if (!base) {
    return new Response("সেবাটি সাময়িকভাবে অনুপলব্ধ।", { status: 503 });
  }

  const token = await readSessionToken();
  let upstream: Response;
  try {
    upstream = await fetch(`${base}/evidence/${id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
      redirect: "manual",
    });
  } catch {
    return new Response("সার্ভারের সঙ্গে সংযোগ করা যায়নি।", { status: 502 });
  }

  // Cloudinary-backed evidence redirects to a short-lived signed URL;
  // pass that redirect through untouched.
  if (upstream.status >= 300 && upstream.status < 400) {
    const location = upstream.headers.get("location");
    if (location) {
      return new Response(null, {
        status: 302,
        headers: { Location: location, "Cache-Control": "no-store" },
      });
    }
  }

  if (!upstream.ok || !upstream.body) {
    return new Response(
      upstream.status === 401 || upstream.status === 403
        ? "এই প্রমাণ দেখার অনুমতি নেই।"
        : "প্রমাণ পাওয়া যায়নি।",
      { status: upstream.status === 401 || upstream.status === 403 ? 403 : 404 },
    );
  }

  const headers = new Headers({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of ["content-type", "content-disposition", "content-length"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { status: 200, headers });
}
