import type { ReactNode } from 'react';
import { format, parseISO } from 'date-fns';
import type { CreateUpdateWorkItemDto, WorkItemDto } from '../types';

/** Rebuild a full work-item update DTO from an existing item plus a patch. */
export function toWorkItemUpdateDto(
  item: WorkItemDto,
  patch: Partial<CreateUpdateWorkItemDto>,
): CreateUpdateWorkItemDto {
  return {
    projectId: item.projectId,
    moduleId: item.moduleId,
    parentWorkItemId: item.parentWorkItemId,
    title: item.title ?? 'Untitled',
    description: item.description,
    ownerId: item.ownerId,
    type: item.type,
    status: item.status,
    priority: item.priority,
    severity: item.severity,
    storyPoints: item.storyPoints,
    originalEstimateMinutes: item.originalEstimateMinutes,
    remainingEstimateMinutes: item.remainingEstimateMinutes,
    timeSpentMinutes: item.timeSpentMinutes,
    startDate: item.startDate,
    dueDate: item.dueDate,
    assigneeId: item.assigneeId,
    sprintId: item.sprintId,
    releaseId: item.releaseId,
    milestoneId: item.milestoneId,
    order: item.order,
    externalCode: item.externalCode,
    ...patch,
  };
}

/** Labelled form field used across the Planning modals. */
export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-foreground">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

/** Shared textarea styling matching the ui Input primitive. */
export const textareaClass =
  'flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60';

export const selectClass =
  'flex h-10 w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60';

export function toDateInput(iso: string | null | undefined): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'yyyy-MM-dd');
  } catch {
    return '';
  }
}

export function toIso(date: string): string | null {
  return date ? new Date(date).toISOString() : null;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'No date';
  try {
    return format(parseISO(iso), 'MMM d, yyyy');
  } catch {
    return 'No date';
  }
}
