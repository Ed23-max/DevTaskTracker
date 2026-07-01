/**
 * Pure delivery math — the two-sided (Developed vs Verified) progress model and
 * the explicit schedule-variance formula. No React, no I/O; unit-friendly.
 *
 * WorkItemStatus (byte): Assigned=0, Pending=1, InDevelopment=2,
 * ReadyForTesting=3, InQa=4, QaCertified=5, PoReview=6, ReadyForProduction=7, Done=8.
 *
 * Two-sided completion (meeting.md / HARDENING2 roll-up truth):
 *   - "Developed"  = developer marked the item complete. Fallback: status has
 *     reached Ready-for-Testing (3) or beyond.
 *   - "Verified & Validated" = QA verified the item. Fallback: status has
 *     reached QA-Certified (5) or beyond. Nothing counts as truly done until
 *     verified (and PO-signed for production items).
 * The two are NEVER merged into a single "done" number.
 */
import type {
  DeliveryProjectDto,
  DeliveryWorkItemDto,
  ProjectRollup,
  ScheduleVariance,
} from './types';

const DEVELOPED_STATUS_THRESHOLD = 3; // ReadyForTesting
const VERIFIED_STATUS_THRESHOLD = 5; // QaCertified
const DONE_STATUS = 8;
const DAY_MS = 86_400_000;
/** Tolerance band (in % points) before a project is flagged behind/ahead. */
const ON_TRACK_TOLERANCE = 5;

/** Has the developer finished this item? Prefers the explicit flag. */
export function isDeveloped(item: DeliveryWorkItemDto): boolean {
  if (item.developerComplete != null) return item.developerComplete;
  return item.status >= DEVELOPED_STATUS_THRESHOLD;
}

/** Has QA verified & validated this item? Prefers the explicit flag. */
export function isVerified(item: DeliveryWorkItemDto): boolean {
  if (item.qaVerified != null) return item.qaVerified;
  return item.status >= VERIFIED_STATUS_THRESHOLD;
}

/** Is this item still open (not fully Done)? */
export function isOpen(item: DeliveryWorkItemDto): boolean {
  return item.status < DONE_STATUS;
}

function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

function pct(part: number, whole: number): number {
  return whole > 0 ? (part / whole) * 100 : 0;
}

export interface ProgressCounts {
  totalCount: number;
  developedCount: number;
  verifiedCount: number;
  percentDeveloped: number;
  percentVerified: number;
}

/** Count developed vs. verified across a set of work items. */
export function computeProgress(items: DeliveryWorkItemDto[]): ProgressCounts {
  let developed = 0;
  let verified = 0;
  for (const it of items) {
    if (isDeveloped(it)) developed++;
    if (isVerified(it)) verified++;
  }
  return {
    totalCount: items.length,
    developedCount: developed,
    verifiedCount: verified,
    percentDeveloped: pct(developed, items.length),
    percentVerified: pct(verified, items.length),
  };
}

/**
 * Derive the two-sided split from a status-count breakdown (used where only the
 * dashboard/report roll-up DTO is available, not the raw work items). Applies
 * the same thresholds: Developed = status >= ReadyForTesting; Verified = status
 * >= QaCertified.
 */
export function splitFromStatusCounts(
  counts: { status: number; count: number }[] | null | undefined,
): ProgressCounts {
  let total = 0;
  let developed = 0;
  let verified = 0;
  for (const c of counts ?? []) {
    total += c.count;
    if (c.status >= DEVELOPED_STATUS_THRESHOLD) developed += c.count;
    if (c.status >= VERIFIED_STATUS_THRESHOLD) verified += c.count;
  }
  return {
    totalCount: total,
    developedCount: developed,
    verifiedCount: verified,
    percentDeveloped: pct(developed, total),
    percentVerified: pct(verified, total),
  };
}

/**
 * Explicit schedule variance — "on-track vs. behind, by how much".
 *
 * Primary (timeline-based): a project with a start (S) and due/target (D) date
 * is expected to burn down its work linearly, reaching 100% *verified* by D.
 *   elapsed          = clamp((now - S) / (D - S), 0..1)
 *   expectedPercent  = elapsed * 100
 *   variancePercent  = actualVerified% - expectedPercent      (negative = behind)
 *   varianceDays     = round(variancePercent/100 * totalDurationDays)
 * A project is "behind" when variancePercent < -TOLERANCE, "ahead" when it
 * exceeds +TOLERANCE, else "on track".
 *
 * Fallback (burndown / due-date-based) when there is no usable timeline: look at
 * incomplete (not-yet-verified) items with a due date in the past. If any are
 * overdue the project is behind, and "behind by X days" = the largest number of
 * days any such item has slipped.
 *
 * Verified (not merely developed) progress is used as the "actual" line because
 * nothing counts as delivered until QA has validated it.
 */
export function computeScheduleVariance(
  project: DeliveryProjectDto,
  items: DeliveryWorkItemDto[],
  percentVerified: number,
  now: number = Date.now(),
): ScheduleVariance {
  const overdueRemaining = items.filter(
    (it) => !isVerified(it) && it.dueDate != null && new Date(it.dueDate).getTime() < now,
  );
  const slippingCount = overdueRemaining.length;

  const start = project.startDate ? new Date(project.startDate).getTime() : null;
  const due = project.dueDate ? new Date(project.dueDate).getTime() : null;

  // Primary: timeline-based variance.
  if (start != null && due != null && due > start) {
    const elapsed = clamp((now - start) / (due - start), 0, 1);
    const expectedPercent = elapsed * 100;
    const variancePercent = percentVerified - expectedPercent;
    const totalDurationDays = (due - start) / DAY_MS;
    const varianceDays = Math.round((variancePercent / 100) * totalDurationDays);
    const state =
      variancePercent < -ON_TRACK_TOLERANCE
        ? 'behind'
        : variancePercent > ON_TRACK_TOLERANCE
          ? 'ahead'
          : 'onTrack';
    return {
      state,
      variancePercent,
      varianceDays,
      basis: 'timeline',
      slippingCount,
    };
  }

  // Fallback: burndown / due-date slippage.
  if (slippingCount > 0) {
    const worstDays = Math.max(
      ...overdueRemaining.map((it) =>
        Math.ceil((now - new Date(it.dueDate as string).getTime()) / DAY_MS),
      ),
    );
    return {
      state: 'behind',
      variancePercent: 0,
      varianceDays: -worstDays,
      basis: 'burndown',
      slippingCount,
    };
  }

  // No timeline and nothing overdue → can't compute a variance.
  return {
    state: items.length > 0 ? 'onTrack' : 'unknown',
    variancePercent: 0,
    varianceDays: 0,
    basis: 'none',
    slippingCount: 0,
  };
}

/** Roll a project's work items up into the full delivery summary. */
export function rollupProject(
  project: DeliveryProjectDto,
  items: DeliveryWorkItemDto[],
  serverSplit?: {
    percentDeveloped?: number | null;
    percentVerified?: number | null;
    developedCount?: number | null;
    verifiedCount?: number | null;
  },
): ProjectRollup {
  const derived = computeProgress(items);

  // Prefer server-supplied split when present; otherwise use the derived one.
  const serverProvidedSplit =
    serverSplit?.percentDeveloped != null && serverSplit?.percentVerified != null;
  const percentDeveloped = serverProvidedSplit
    ? (serverSplit!.percentDeveloped as number)
    : derived.percentDeveloped;
  const percentVerified = serverProvidedSplit
    ? (serverSplit!.percentVerified as number)
    : derived.percentVerified;
  const developedCount =
    serverSplit?.developedCount != null
      ? serverSplit.developedCount
      : derived.developedCount;
  const verifiedCount =
    serverSplit?.verifiedCount != null
      ? serverSplit.verifiedCount
      : derived.verifiedCount;

  const remaining = items.filter((it) => !isVerified(it));
  const remainingMinutes = remaining.reduce(
    (sum, it) => sum + (it.remainingEstimateMinutes ?? 0),
    0,
  );

  const variance = computeScheduleVariance(project, items, percentVerified);

  const slipping = items
    .filter(
      (it) =>
        !isVerified(it) &&
        it.dueDate != null &&
        new Date(it.dueDate).getTime() < Date.now(),
    )
    .sort(
      (a, b) =>
        new Date(a.dueDate as string).getTime() -
        new Date(b.dueDate as string).getTime(),
    );

  return {
    project,
    totalCount: derived.totalCount,
    developedCount,
    verifiedCount,
    percentDeveloped,
    percentVerified,
    remainingCount: remaining.length,
    remainingMinutes,
    variance,
    slipping,
    serverProvidedSplit,
  };
}

/** Human label for a signed variance-days value. */
export function varianceLabel(v: ScheduleVariance): string {
  if (v.state === 'unknown') return 'No data';
  if (v.state === 'onTrack') return 'On track';
  const days = Math.abs(v.varianceDays);
  if (v.state === 'behind') {
    if (days > 0) return `Behind by ${days} day${days === 1 ? '' : 's'}`;
    if (v.slippingCount > 0)
      return `Behind — ${v.slippingCount} item${v.slippingCount === 1 ? '' : 's'} slipping`;
    return 'Behind';
  }
  // ahead
  return days > 0 ? `Ahead by ${days} day${days === 1 ? '' : 's'}` : 'Ahead of schedule';
}

/** Aggregate several project roll-ups into a portfolio-wide roll-up. */
export function aggregateRollups(rollups: ProjectRollup[]): ProgressCounts & {
  projectCount: number;
  behindCount: number;
  onTrackCount: number;
  remainingCount: number;
} {
  const total = rollups.reduce((s, r) => s + r.totalCount, 0);
  const developed = rollups.reduce((s, r) => s + r.developedCount, 0);
  const verified = rollups.reduce((s, r) => s + r.verifiedCount, 0);
  return {
    totalCount: total,
    developedCount: developed,
    verifiedCount: verified,
    percentDeveloped: pct(developed, total),
    percentVerified: pct(verified, total),
    projectCount: rollups.length,
    behindCount: rollups.filter((r) => r.variance.state === 'behind').length,
    onTrackCount: rollups.filter(
      (r) => r.variance.state === 'onTrack' || r.variance.state === 'ahead',
    ).length,
    remainingCount: rollups.reduce((s, r) => s + r.remainingCount, 0),
  };
}
