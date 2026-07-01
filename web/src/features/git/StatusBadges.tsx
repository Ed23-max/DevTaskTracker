import { formatDistanceToNow, format } from 'date-fns';
import { GitCommitHorizontal, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * "Last pushed" indicator for a work item. Pass `workItem.lastPushedAt`.
 * Renders a muted "no pushes yet" hint when null so reviewers can distinguish
 * "not pushed" from "unknown".
 */
export function LastPushedBadge({
  lastPushedAt,
  className,
}: {
  lastPushedAt: string | null | undefined;
  className?: string;
}) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 text-xs text-muted-foreground', className)}
      title={lastPushedAt ? format(new Date(lastPushedAt), 'PPpp') : undefined}
    >
      <GitCommitHorizontal className="h-3.5 w-3.5" />
      {lastPushedAt
        ? `Pushed ${formatDistanceToNow(new Date(lastPushedAt), { addSuffix: true })}`
        : 'No pushes yet'}
    </span>
  );
}

/**
 * "Last deployed" indicator for a project. Pass `project.lastDeployedAt`.
 */
export function LastDeployedBadge({
  lastDeployedAt,
  className,
}: {
  lastDeployedAt: string | null | undefined;
  className?: string;
}) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 text-xs text-muted-foreground', className)}
      title={lastDeployedAt ? format(new Date(lastDeployedAt), 'PPpp') : undefined}
    >
      <Rocket className="h-3.5 w-3.5" />
      {lastDeployedAt
        ? `Deployed ${formatDistanceToNow(new Date(lastDeployedAt), { addSuffix: true })}`
        : 'Not deployed yet'}
    </span>
  );
}
