import { Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import { GitCommitHorizontal, GitBranch, Link2 as LinkIcon } from 'lucide-react';
import { Avatar, Badge, EmptyState, Spinner } from '@/components/ui';
import { useWorkItemCommits } from './hooks';
import type { CommitDto } from './types';

/**
 * Commits linked to a single work item — designed to be dropped into the work-item
 * drawer as a "Commits" tab. Record-only: pushes are captured via the git webhook and
 * linked by parsing the work-item key from the commit message.
 */
export function CommitsPanel({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useWorkItemCommits(workItemId);
  const commits = data?.items ?? [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner className="h-5 w-5 text-primary" />
      </div>
    );
  }

  if (commits.length === 0) {
    return (
      <EmptyState
        icon={GitCommitHorizontal}
        title="No commits yet"
        description="Pushes referencing this item's key (e.g. its external code) will appear here automatically."
      />
    );
  }

  return (
    <ol className="space-y-2">
      {commits.map((c) => (
        <CommitRow key={c.id} commit={c} />
      ))}
    </ol>
  );
}

export function CommitRow({ commit }: { commit: CommitDto }) {
  const title = commit.message.split('\n')[0];
  const committed = new Date(commit.committedAt);
  return (
    <li className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-start gap-3">
        <Avatar size="sm" name={commit.authorName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground" title={title}>
            {title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">{commit.authorName}</span>
            <span title={format(committed, 'PPpp')}>
              {formatDistanceToNow(committed, { addSuffix: true })}
            </span>
            {commit.branch && (
              <span className="inline-flex items-center gap-1">
                <GitBranch className="h-3 w-3" /> {commit.branch}
              </span>
            )}
            {commit.repository && <span>{commit.repository}</span>}
            <Badge variant="outline" className="font-mono">
              {commit.sha.slice(0, 7)}
            </Badge>
            {commit.workItemId ? (
              <Link
                to={`/work-items?workItemId=${commit.workItemId}`}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <LinkIcon className="h-3 w-3" /> View work item
              </Link>
            ) : (
              <span className="italic text-muted-foreground/70">
                not linked to a work item
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
