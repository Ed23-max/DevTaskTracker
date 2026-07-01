import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, ScrollText, X } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Spinner,
} from '@/components/ui';
import { UserPicker } from '@/features/common';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { Field, extractApiError } from '@/features/settings/controls';
import { useAuditLog } from './hooks';
import type { PermissionAuditLogDto } from './types';

const PAGE_SIZE = 25;

export function AuditLogTab() {
  const [action, setAction] = useState('');
  const [actorUserId, setActorUserId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);

  const query = useAuditLog({
    action: action || undefined,
    actorUserId: actorUserId || undefined,
    skipCount: page * PAGE_SIZE,
    maxResultCount: PAGE_SIZE,
  });

  const userMap = useUserMap();
  const items = query.data?.items ?? [];
  const total = query.data?.totalCount ?? 0;
  const maxPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);

  function resetPageAnd(fn: () => void) {
    fn();
    setPage(0);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[1fr_1fr_auto]">
          <Field label="Action">
            <Input
              value={action}
              onChange={(e) => resetPageAnd(() => setAction(e.target.value))}
              placeholder="e.g. GrantPermission"
            />
          </Field>
          <Field label="Actor">
            <UserPicker
              value={actorUserId}
              onChange={(id) => resetPageAnd(() => setActorUserId(id))}
              placeholder="Any user"
            />
          </Field>
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() =>
                resetPageAnd(() => {
                  setAction('');
                  setActorUserId(null);
                })
              }
              disabled={!action && !actorUserId}
            >
              <X className="h-4 w-4" /> Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-6 w-6 text-primary" />
            </div>
          ) : query.isError ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {extractApiError(query.error, 'Could not load the audit log.')}
            </p>
          ) : items.length === 0 ? (
            <EmptyState
              icon={ScrollText}
              title="No audit entries"
              description="Permission changes will be recorded here."
            />
          ) : (
            <div className="divide-y divide-border">
              {items.map((entry) => (
                <AuditRow
                  key={entry.id}
                  entry={entry}
                  userMap={userMap}
                  expanded={expanded === entry.id}
                  onToggle={() => setExpanded((cur) => (cur === entry.id ? null : entry.id))}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {total > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= maxPage}
              onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function AuditRow({
  entry,
  userMap,
  expanded,
  onToggle,
}: {
  entry: PermissionAuditLogDto;
  userMap: ReturnType<typeof useUserMap>;
  expanded: boolean;
  onToggle: () => void;
}) {
  let when = entry.timestamp;
  try {
    when = format(new Date(entry.timestamp), 'yyyy-MM-dd HH:mm:ss');
  } catch {
    /* keep raw value */
  }

  // Actor is always a user id — render it as a name, never a raw GUID.
  const actor = entry.actorUserId
    ? userDisplayName(userMap.get(entry.actorUserId))
    : 'System';

  // The target id is a user GUID when targetType is "User"; resolve those to a
  // name too. For role / resource targets the id is already a name or a
  // resource key, so it's shown as-is.
  const isUserTarget = (entry.targetType ?? '').toLowerCase() === 'user';
  const targetLabel = entry.targetId
    ? isUserTarget
      ? userDisplayName(userMap.get(entry.targetId))
      : entry.targetId
    : null;

  return (
    <div className="px-4 py-3">
      <button onClick={onToggle} className="flex w-full items-center gap-3 text-left">
        <Badge variant="primary" className="shrink-0">
          {entry.action || 'Change'}
        </Badge>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-foreground">
            {entry.targetType}
            {targetLabel ? ` · ${targetLabel}` : ''}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {when} · actor {actor}
          </span>
        </span>
        {entry.dataJson && (
          <ChevronRight
            className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
              expanded ? 'rotate-90' : ''
            }`}
          />
        )}
      </button>
      {expanded && entry.dataJson && (
        <pre className="mt-2 overflow-x-auto rounded-md bg-muted/50 p-3 text-xs text-muted-foreground scrollbar-thin">
          {safeFormatJson(entry.dataJson)}
        </pre>
      )}
    </div>
  );
}

function safeFormatJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}
