/**
 * Evidence file rules — shared by the picker (client) and the upload
 * Server Action (server) so both enforce exactly the same limits.
 * Client-safe: no server-only imports, no secrets.
 */

export const EVIDENCE_MAX_BYTES = 10 * 1024 * 1024;
export const EVIDENCE_MAX_FILES = 6;
export const EVIDENCE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,audio/mpeg,audio/wav,audio/ogg,video/mp4,video/webm,application/pdf,.doc,.docx";

const ACCEPTED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "video/mp4",
  "video/webm",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const ACCEPTED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".mp3",
  ".wav",
  ".ogg",
  ".mp4",
  ".webm",
  ".pdf",
  ".doc",
  ".docx",
];

export function formatEvidenceSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("bn-BD")} কেবি`;
  }
  return `${Number((bytes / (1024 * 1024)).toFixed(1)).toLocaleString("bn-BD")} এমবি`;
}

export function isAcceptedEvidenceType(file: { name: string; type: string }): boolean {
  if (file.type && ACCEPTED_MIME.has(file.type)) return true;
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

/** Returns a Bengali rejection reason, or null when the file is acceptable. */
export function validateEvidenceFile(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  if (file.size <= 0) {
    return `"${file.name}" — ফাইলটি খালি, অন্য ফাইল বেছে নিন`;
  }
  if (!isAcceptedEvidenceType(file)) {
    return `"${file.name}" — এই ধরনের ফাইল সমর্থিত নয়। ছবি (JPG/PNG/WebP), PDF, অডিও (MP3/WAV) বা ভিডিও (MP4/WebM) দিন`;
  }
  if (file.size > EVIDENCE_MAX_BYTES) {
    return `"${file.name}" — ${formatEvidenceSize(file.size)}, সর্বোচ্চ ১০ এমবি পর্যন্ত দেওয়া যায়`;
  }
  return null;
}
