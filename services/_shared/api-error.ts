export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;
  /** Seconds from a 429 `Retry-After` header, when the backend sent one. */
  readonly retryAfterSeconds?: number;
  constructor({
    message,
    status,
    code,
    details,
    retryAfterSeconds,
  }: {
    message: string;
    status: number;
    code?: string;
    details?: unknown;
    retryAfterSeconds?: number;
  }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const BENGALI = /[\u0980-\u09FF]/;
/** Markers that mean a message is a raw technical leak, never user copy. */
const TECHNICAL_MARKERS =
  /(\bat\s+\w+\s*\(|stack|trace|mongodb|mongoose|ECONN|ENOTFOUND|ETIMEDOUT|fetch failed|TypeError|ReferenceError|SyntaxError|CastError|ValidationError|duplicate key|E11000|undefined is not|null is not|internal server error|<!DOCTYPE|<html)/i;

/**
 * The only path a backend message may take to the screen.
 *
 * The backend contract promises `{ success:false, message (Bengali), code }`,
 * so a short Bengali validation message on a 4xx is safe and useful to show.
 * Anything else — English, a stack fragment, a driver error, a 5xx body —
 * is replaced with a Bengali message that says what to do next. Raw
 * exceptions must never reach a whistleblower's screen.
 */
export function userFacingError(
  error: unknown,
  fallback = "অনুরোধটি সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
): string {
  if (isApiError(error)) {
    const message = error.message?.trim() ?? "";
    const isSafeBackendMessage =
      error.status >= 400 &&
      error.status < 500 &&
      message.length > 0 &&
      message.length <= 240 &&
      BENGALI.test(message) &&
      !TECHNICAL_MARKERS.test(message);
    if (isSafeBackendMessage) return message;

    if (error.status === 0 || error.status === 408) {
      return "সার্ভারের সঙ্গে সংযোগ করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।";
    }
    if (error.status === 401) {
      return "আপনার সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।";
    }
    if (error.status === 403) {
      return "এই কাজটি করার অনুমতি আপনার নেই। একজন অ্যাডমিনের সঙ্গে যোগাযোগ করুন।";
    }
    if (error.status === 404) {
      return "অনুরোধ করা তথ্যটি পাওয়া যায়নি। তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।";
    }
    if (error.status === 409) {
      return "তথ্যটি এরই মধ্যে বদলে গেছে। পাতাটি নতুন করে লোড করে আবার চেষ্টা করুন।";
    }
    if (error.status === 413) {
      return "ফাইলটি অনুমোদিত আকারের চেয়ে বড়। ছোট ফাইল বেছে আবার চেষ্টা করুন।";
    }
    if (error.status === 429) {
      const wait = error.retryAfterSeconds;
      return wait && wait > 0
        ? `অনেক বেশি অনুরোধ পাঠানো হয়েছে। প্রায় ${wait} সেকেন্ড অপেক্ষা করে আবার চেষ্টা করুন।`
        : "অনেক বেশি অনুরোধ পাঠানো হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।";
    }
    if (error.status >= 500) {
      return "সার্ভারে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।";
    }
    return fallback;
  }
  return fallback;
}
