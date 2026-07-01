import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind class names with conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Pull the backend's friendly message out of an ABP RemoteServiceError so the UI
 * can show *why* a request failed (duplicate key, validation, permission) instead
 * of a generic "try again". Falls back gracefully when the shape isn't ABP's.
 */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  const data = (error as { response?: { data?: unknown } })?.response?.data as
    | { error?: { message?: string; details?: string; validationErrors?: { message?: string }[] } }
    | undefined;
  const err = data?.error;
  // Prefer the specific field-level reasons; ABP's top-level `message` for a
  // validation failure is just a generic "Your request is not valid!".
  const validation = err?.validationErrors?.map((v) => v.message).filter(Boolean).join(' ');
  return validation || err?.message || err?.details || fallback;
}

/** Produce initials from a name/username for avatar fallbacks. */
export function initials(name: string | undefined | null): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
