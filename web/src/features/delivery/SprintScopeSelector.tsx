/**
 * Sprint scope selector for the Kanban board. Loads a project's sprints,
 * defaults to the active sprint (SprintStatus.Active = 1), and reports the
 * chosen sprint id (or undefined for "all work") back to the caller so the
 * board can pass `sprintId` to the work-item query.
 *
 * Self-contained so the board's own edit stays tiny: it owns the selection
 * state, the active-sprint default, and the UI. The board just renders it and
 * consumes `value`.
 */
import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProjectSprints } from './useDelivery';

const ALL = '__all__';
const SPRINT_STATUS_ACTIVE = 1;

export interface SprintScope {
  /** Selected sprint id, or undefined when scoped to all work. */
  sprintId: string | undefined;
  /** Rendered selector control. */
  control: React.ReactNode;
}

/**
 * Hook + control for scoping a board to a sprint. Defaults to the active sprint
 * on first load; the user can switch to another sprint or "All work".
 */
export function useSprintScope(projectId: string | null): SprintScope {
  const sprintsQuery = useProjectSprints(projectId);
  const sprints = sprintsQuery.data ?? [];
  // null = not yet initialised (waiting to pick the active-sprint default).
  const [selected, setSelected] = useState<string | null>(null);

  // Reset when the project changes so the active-sprint default re-applies.
  useEffect(() => {
    setSelected(null);
  }, [projectId]);

  // Once sprints load, default to the active sprint (if any).
  useEffect(() => {
    if (selected !== null || sprints.length === 0) return;
    const active = sprints.find((s) => s.status === SPRINT_STATUS_ACTIVE);
    setSelected(active ? active.id : ALL);
  }, [sprints, selected]);

  const value = selected === null || selected === ALL ? undefined : selected;

  const control = (
    <label className="relative inline-flex items-center">
      <Timer className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
      <span className="sr-only">Scope board to sprint</span>
      <select
        value={selected ?? ALL}
        onChange={(e) => setSelected(e.target.value)}
        disabled={sprintsQuery.isLoading}
        className={cn(
          'h-9 min-w-[12rem] appearance-none rounded-md border border-border bg-input pl-9 pr-9 text-sm text-foreground shadow-sm transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary',
        )}
      >
        <option value={ALL}>All work</option>
        {sprints.map((s) => (
          <option key={s.id} value={s.id}>
            {s.title ?? 'Sprint'}
            {s.status === SPRINT_STATUS_ACTIVE ? ' · active' : ''}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden
      >
        <path
          d="m6 8 4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </label>
  );

  return { sprintId: value, control };
}
