/**
 * Shared fetch wrapper for the Happy Yoga Nepal REST API.
 *
 * Every failure mode (network error, non-2xx status, non-JSON body, or a JSON
 * body with `success: false`) is turned into a thrown ApiError carrying the
 * server-provided message, so callers never mistake a failure for a success.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export const errorMessage = (err: unknown): string =>
  err instanceof Error && err.message ? err.message : 'Unexpected error. Please try again.';

interface ApiEnvelope {
  success?: boolean;
  error?: string;
  message?: string;
}

const asEnvelope = (body: unknown): ApiEnvelope =>
  typeof body === 'object' && body !== null ? (body as ApiEnvelope) : {};

export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    throw new ApiError(`Cannot reach the ashram API (${url}): ${errorMessage(err)}`, 0);
  }

  const raw = await res.text();
  let body: unknown = null;
  if (raw) {
    try {
      body = JSON.parse(raw);
    } catch {
      throw new ApiError(
        `Unexpected non-JSON response from ${url} (HTTP ${res.status}).`,
        res.status,
        raw
      );
    }
  }

  const envelope = asEnvelope(body);
  if (!res.ok || envelope.success === false) {
    throw new ApiError(
      envelope.error || envelope.message || `Request to ${url} failed with HTTP ${res.status}.`,
      res.status,
      body
    );
  }

  return body as T;
}
