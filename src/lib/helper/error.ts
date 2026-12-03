import { ApiError } from "@/lib/api/client";

/** Backend puts the human-readable reason in `error` (ApiError.detail). */
export function getApiErrorMessage(error: unknown, fallback = "Terjadi kesalahan.") {
  if (error instanceof ApiError) return error.detail ?? error.message;
  return error instanceof Error ? error.message : fallback;
}
