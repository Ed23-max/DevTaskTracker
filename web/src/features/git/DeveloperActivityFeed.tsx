import { useMemo, useState } from 'react';
import { GitCommitHorizontal } from 'lucide-react';
import { EmptyState, Spinner } from '@/components/ui';
import { Field, Select } from '@/features/hierarchy/form-controls';
import { useUsers, useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useDeveloperFeed } from './hooks';
import { CommitRow } from './CommitsPanel';

/**
 * Per-developer activity feed: recent commits/pushes, optionally scoped to a single
 * developer (matched by their email against the captured commit author email).
 */
export function DeveloperActivityFeed() {
  const { data: users = [] } = useUsers();
  const userMap = useUserMap();
  const [userId, setUserId] = useState<string>('');

  const authorEmail = useMemo(() => {
    const u = userId ? userMap.get(userId) : undefined;
    return u?.email ?? undefined;
  }, [userId, userMap]);

  const { data, isLoading } = useDeveloperFeed({ authorEmail });
  const commits = data?.items ?? [];

  const usersWithEmail = users.filter((u) => u.email);

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Field label="Developer" htmlFor="feed-developer">
          <Select
            id="feed-developer"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">All developers</option>
            {usersWithEmail.map((u) => (
              <option key={u.id} value={u.id}>
                {userDisplayName(u)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner className="h-5 w-5 text-primary" />
        </div>
      ) : commits.length === 0 ? (
        <EmptyState
          icon={GitCommitHorizontal}
          title="No commit activity"
          description={
            userId
              ? "This developer has no captured pushes yet (or their commit email doesn't match)."
              : 'Pushes captured via the git webhook will appear here.'
          }
        />
      ) : (
        <ol className="space-y-2">
          {commits.map((c) => (
            <CommitRow key={c.id} commit={c} />
          ))}
        </ol>
      )}
    </div>
  );
}
