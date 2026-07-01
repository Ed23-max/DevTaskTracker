/**
 * Presentational delivery widgets. The two-sided completion truth is enforced
 * visually: "Developed" and "Verified & Validated" are ALWAYS rendered as two
 * distinct bars and never merged into a single progress number.
 */
import { AlertTriangle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { varianceLabel } from './deliveryMath';
import type { ScheduleVariance } from './types';

const DEVELOPED_COLOR = 'bg-sky-500';
const VERIFIED_COLOR = 'bg-emerald-500';

function clampPct(v: number): number {
  return Math.max(0, Math.min(100, v));
}

/**
 * Two distinct bars — Developed (what the builder claims) above Verified &
 * Validated (what QA has confirmed). The verified bar can never exceed the
 * developed bar in reality, and nothing reads 100% until it is verified.
 */
export function TwoSidedProgress({
  percentDeveloped,
  percentVerified,
  developedCount,
  verifiedCount,
  totalCount,
  compact = false,
}: {
  percentDeveloped: number;
  percentVerified: number;
  developedCount?: number;
  verifiedCount?: number;
  totalCount?: number;
  compact?: boolean;
}) {
  return (
    <div className={cn('space-y-2', compact ? 'space-y-1.5' : 'space-y-2.5')}>
      <ProgressRow
        label="Developed"
        hint="developer-complete"
        color={DEVELOPED_COLOR}
        percent={percentDeveloped}
        count={developedCount}
        total={totalCount}
        compact={compact}
      />
      <ProgressRow
        label="Verified & Validated"
        hint="QA-verified"
        color={VERIFIED_COLOR}
        percent={percentVerified}
        count={verifiedCount}
        total={totalCount}
        compact={compact}
      />
    </div>
  );
}

function ProgressRow({
  label,
  hint,
  color,
  percent,
  count,
  total,
  compact,
}: {
  label: string;
  hint: string;
  color: string;
  percent: number;
  count?: number;
  total?: number;
  compact: boolean;
}) {
  const value = clampPct(percent);
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span
          className={cn(
            'font-medium text-foreground',
            compact ? 'text-xs' : 'text-sm',
          )}
        >
          {label}
          {!compact && (
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              ({hint})
            </span>
          )}
        </span>
        <span
          className={cn(
            'tabular-nums text-muted-foreground',
            compact ? 'text-xs' : 'text-sm',
          )}
        >
          {Math.round(value)}%
          {count != null && total != null && (
            <span className="ml-1 text-xs">
              · {count}/{total}
            </span>
          )}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={cn('h-full rounded-full transition-all', color)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

const VARIANCE_TONE: Record<ScheduleVariance['state'], string> = {
  onTrack: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  ahead: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  behind: 'bg-danger/10 text-danger',
  unknown: 'bg-muted text-muted-foreground',
};

/** Explicit on-track / behind / by-how-much indicator (schedule variance). */
export function ScheduleVarianceBadge({
  variance,
  className,
}: {
  variance: ScheduleVariance;
  className?: string;
}) {
  const Icon =
    variance.state === 'behind'
      ? AlertTriangle
      : variance.state === 'ahead'
        ? TrendingUp
        : variance.state === 'onTrack'
          ? CheckCircle2
          : Clock;
  const basisHint =
    variance.basis === 'timeline'
      ? `${variance.variancePercent >= 0 ? '+' : ''}${Math.round(
          variance.variancePercent,
        )}% vs. plan`
      : variance.basis === 'burndown'
        ? `${variance.slippingCount} item(s) overdue`
        : 'no timeline set';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        VARIANCE_TONE[variance.state],
        className,
      )}
      title={`Schedule variance (${basisHint})`}
    >
      <Icon className="h-3.5 w-3.5" />
      {varianceLabel(variance)}
    </span>
  );
}

/** Small two-sided completion chips for compact rows (e.g. work-item lists). */
export function DevVerifiedChips({
  developed,
  verified,
}: {
  developed: boolean;
  verified: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Badge variant={developed ? 'primary' : 'outline'}>
        {developed ? 'Developed' : 'In build'}
      </Badge>
      <Badge variant={verified ? 'success' : 'outline'}>
        {verified ? 'Verified' : 'Unverified'}
      </Badge>
    </div>
  );
}
