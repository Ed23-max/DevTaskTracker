import { CalendarDays } from 'lucide-react';
import { Avatar, Badge } from '@/components/ui';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useWorkItemLabels } from './hooks';
import { CompletionIndicators } from './CompletionIndicators';
import { LabelChip } from './WorkItemCollab';
import {
  PRIORITY_LABELS,
  PRIORITY_VARIANTS,
  STATUS_LABELS,
  STATUS_VARIANTS,
  TYPE_LABELS,
  TYPE_VARIANTS,
} from './constants';
import type { WorkItemDto } from './types';

/** Inline coloured label chips for a work item row. */
function RowLabels({ workItemId }: { workItemId: string }) {
  const { data } = useWorkItemLabels(workItemId);
  const labels = data?.items ?? [];
  if (labels.length === 0) return null;
  return (
    <span className="ml-1 inline-flex flex-wrap gap-1 align-middle">
      {labels.map((l) => (
        <LabelChip key={l.id} label={l} />
      ))}
    </span>
  );
}

export function WorkItemsTable({
  items,
  onRowClick,
}: {
  items: WorkItemDto[];
  onRowClick: (id: string) => void;
}) {
  const userMap = useUserMap();

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">Title</th>
            <th className="px-4 py-2.5 font-medium">Type</th>
            <th className="px-4 py-2.5 font-medium">Status</th>
            <th className="px-4 py-2.5 font-medium">Completion</th>
            <th className="px-4 py-2.5 font-medium">Priority</th>
            <th className="px-4 py-2.5 font-medium">Assignee</th>
            <th className="px-4 py-2.5 font-medium">Due</th>
          </tr>
        </thead>
        <tbody>
          {items.map((wi) => {
            const assignee = wi.assigneeId ? userMap.get(wi.assigneeId) : undefined;
            return (
              <tr
                key={wi.id}
                onClick={() => onRowClick(wi.id)}
                className="cursor-pointer border-b border-border last:border-0 transition-colors hover:bg-surface-hover"
              >
                <td className="px-4 py-3">
                  <span className="font-medium text-foreground">{wi.title}</span>
                  <RowLabels workItemId={wi.id} />
                </td>
                <td className="px-4 py-3">
                  <Badge variant={TYPE_VARIANTS[wi.type]}>{TYPE_LABELS[wi.type]}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={STATUS_VARIANTS[wi.status]}>
                    {STATUS_LABELS[wi.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <CompletionIndicators item={wi} showClientVisible />
                </td>
                <td className="px-4 py-3">
                  <Badge variant={PRIORITY_VARIANTS[wi.priority]}>
                    {PRIORITY_LABELS[wi.priority]}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  {assignee ? (
                    <div className="flex items-center gap-2">
                      <Avatar size="sm" name={userDisplayName(assignee)} />
                      <span className="text-muted-foreground">
                        {userDisplayName(assignee)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {wi.dueDate ? (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {new Date(wi.dueDate).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
