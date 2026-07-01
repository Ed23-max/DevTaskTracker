import { FolderKanban } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProjectDto } from './types';

interface ProjectSelectorProps {
  projects: ProjectDto[];
  value: string | null;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * Compact project picker used across the engagement pages. Styled to match the
 * design system's input tokens; selection is persisted by the caller.
 */
export function ProjectSelector({
  projects,
  value,
  onChange,
  className,
}: ProjectSelectorProps) {
  return (
    <label className={cn('relative inline-flex items-center', className)}>
      <FolderKanban className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
      <span className="sr-only">Select project</span>
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'h-10 min-w-[14rem] appearance-none rounded-md border border-border bg-input pl-9 pr-9 text-sm text-foreground shadow-sm transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary',
        )}
      >
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.key ? `${p.key} · ` : ''}
            {p.title ?? 'Untitled project'}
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
}
