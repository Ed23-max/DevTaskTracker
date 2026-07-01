import { format } from 'date-fns';
import { Code2, Eye, ShieldCheck, Stamp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import type { UserLookup } from '@/features/hierarchy/types';

/**
 * Minimal structural shape the indicators need. Declared with optional fields so
 * that both the hierarchy `WorkItemDto` (fully typed) and the agile board's
 * leaner `WorkItemDto` (whose type predates these fields but whose runtime
 * payload still carries them) satisfy it.
 */
export interface CompletionItem {
  developerComplete?: boolean;
  developerCompletedAt?: string | null;
  developerCompletedBy?: string | null;
  qaVerified?: boolean;
  qaVerifiedAt?: string | null;
  qaVerifiedBy?: string | null;
  poSignedOff?: boolean;
  poSignedOffAt?: string | null;
  poSignedOffBy?: string | null;
  clientVisible?: boolean;
}

/**
 * Two-sided completion indicators shown everywhere a work item's progress is
 * surfaced: **Developed** (developerComplete) and **Verified & Validated**
 * (qaVerified) are ALWAYS distinct — never merged into a single "done" — plus a
 * **PO signed** marker (poSignedOff). Optionally shows client visibility.
 */

function whenTooltip(
  userMap: Map<string, UserLookup>,
  active: boolean,
  at: string | null | undefined,
  by: string | null | undefined,
  activeVerb: string,
  inactiveText: string,
): string {
  if (!active) return inactiveText;
  const who = by ? userDisplayName(userMap.get(by)) : 'someone';
  let when = '';
  if (at) {
    try {
      when = ` · ${format(new Date(at), 'PP p')}`;
    } catch {
      when = '';
    }
  }
  return `${activeVerb} by ${who}${when}`;
}

function Indicator({
  active,
  icon: Icon,
  label,
  labeled,
  tooltip,
  activeClass,
}: {
  active: boolean;
  icon: typeof Code2;
  label: string;
  labeled: boolean;
  tooltip: string;
  activeClass: string;
}) {
  return (
    <span
      title={tooltip}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        active
          ? activeClass
          : 'border border-dashed border-border text-muted-foreground/60',
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {labeled && <span>{label}</span>}
    </span>
  );
}

export function CompletionIndicators({
  item,
  labeled = false,
  showClientVisible = false,
  className,
}: {
  item: CompletionItem;
  /** Show text labels next to each icon (drawer). Icons-only when false (rows/cards). */
  labeled?: boolean;
  /** Also render a client-visible marker. */
  showClientVisible?: boolean;
  className?: string;
}) {
  const userMap = useUserMap();

  return (
    <div
      className={cn('flex flex-wrap items-center gap-1.5', className)}
      aria-label="Completion status"
    >
      <Indicator
        active={!!item.developerComplete}
        icon={Code2}
        label="Developed"
        labeled={labeled}
        activeClass="bg-primary/10 text-primary"
        tooltip={whenTooltip(
          userMap,
          !!item.developerComplete,
          item.developerCompletedAt,
          item.developerCompletedBy,
          'Developed',
          'Not yet developer-complete',
        )}
      />
      <Indicator
        active={!!item.qaVerified}
        icon={ShieldCheck}
        label="Verified & Validated"
        labeled={labeled}
        activeClass="bg-success/10 text-success"
        tooltip={whenTooltip(
          userMap,
          !!item.qaVerified,
          item.qaVerifiedAt,
          item.qaVerifiedBy,
          'Verified & validated',
          'Not yet QA-verified',
        )}
      />
      <Indicator
        active={!!item.poSignedOff}
        icon={Stamp}
        label="PO signed"
        labeled={labeled}
        activeClass="bg-warning/15 text-warning"
        tooltip={whenTooltip(
          userMap,
          !!item.poSignedOff,
          item.poSignedOffAt,
          item.poSignedOffBy,
          'Signed off',
          'Not yet PO-signed',
        )}
      />
      {showClientVisible && (
        <Indicator
          active={!!item.clientVisible}
          icon={Eye}
          label={item.clientVisible ? 'Client-visible' : 'Internal only'}
          labeled={labeled}
          activeClass="bg-primary/10 text-primary"
          tooltip={
            item.clientVisible
              ? 'Visible to the client'
              : 'Internal only — not exposed to the client'
          }
        />
      )}
    </div>
  );
}
