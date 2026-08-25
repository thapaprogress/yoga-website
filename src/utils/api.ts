import { ScheduleItem, YogaPackage } from '../types';
import { dailyAshramSchedule, happyYogaPackages } from '../data/happyYogaData';
import { filterScheduleByPeriod } from './filters';

/** Every Express endpoint answers with `success` plus an entity or an `error`. */
export interface ApiEnvelope {
  success?: boolean;
  error?: string;
  message?: string;
}

/** Payload of a request that may have failed, so entity fields are optional. */
export type ApiPayload<T> = Partial<T> & ApiEnvelope;

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
  /** Fallback thrown by `apiRequest` when the response carries no `error`. */
  errorMessage?: string;
}

/** Request init for a JSON POST/PUT, optionally authenticated as an admin. */
export const jsonRequestInit = (
  body: unknown,
  { method = 'POST', token }: { method?: 'POST' | 'PUT' | 'DELETE'; token?: string | null } = {}
): RequestInit => ({
  method,
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(body),
});

/** Performs a JSON request and returns the parsed payload plus the raw status. */
export const apiFetch = async <T = unknown>(
  path: string,
  { method = 'GET', body, token }: ApiRequestOptions = {}
): Promise<{ ok: boolean; status: number; data: ApiPayload<T> }> => {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, {
    method,
    ...(Object.keys(headers).length > 0 ? { headers } : {}),
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = (await res.json()) as ApiPayload<T>;
  return { ok: res.ok, status: res.status, data };
};

/** Like `apiFetch`, but throws when the request or the API call itself failed. */
export const apiRequest = async <T = unknown>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T & ApiEnvelope> => {
  const { ok, data } = await apiFetch<T>(path, options);
  if (!ok || !data.success) {
    throw new Error(data.error || options.errorMessage || 'Request to the ashram API failed.');
  }
  return data as T & ApiEnvelope;
};

/** Live catalogue with the bundled Himalayan catalogue as offline fallback. */
export const fetchPackagesWithFallback = async (): Promise<YogaPackage[]> => {
  try {
    const { data } = await apiFetch<{ packages: YogaPackage[] }>('/api/packages');
    return data.packages?.length ? data.packages : happyYogaPackages;
  } catch {
    return happyYogaPackages;
  }
};

/** Live timetable with the bundled Raniban routine as offline fallback. */
export const fetchScheduleWithFallback = async (period = 'All'): Promise<ScheduleItem[]> => {
  const query = period === 'All' ? '' : `?period=${encodeURIComponent(period)}`;
  try {
    const { data } = await apiFetch<{ schedule: ScheduleItem[] }>(`/api/schedule${query}`);
    return data.schedule ?? filterScheduleByPeriod(dailyAshramSchedule, period);
  } catch {
    return filterScheduleByPeriod(dailyAshramSchedule, period);
  }
};
