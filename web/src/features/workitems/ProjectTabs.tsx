import { useRef } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import { Activity, Download, Paperclip, Trash2, Upload } from 'lucide-react';
import { Avatar, Button, EmptyState, Spinner } from '@/components/ui';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useAuth } from '@/features/auth/auth-context';
import {
  useDeleteEntityAttachment,
  useDownloadAttachment,
  useEntityActivity,
  useEntityAttachments,
  useUploadEntityAttachment,
} from './hooks';

const PROJECT = 'Project';

function relTime(iso: string) {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return '';
  }
}
function absTime(iso: string) {
  try {
    return format(new Date(iso), 'PP p');
  } catch {
    return '';
  }
}
function humanizeAction(action: string | null): string {
  if (!action) return 'updated this project';
  const spaced = action.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toLowerCase() + spaced.slice(1);
}

/** Project-wide activity timeline. Wire as a ProjectDetail "Activity" tab. */
export function ProjectActivityTab({ projectId }: { projectId: string }) {
  const { data, isLoading, isError, refetch } = useEntityActivity(PROJECT, projectId);
  const userMap = useUserMap();
  const logs = data?.items ?? [];

  if (isLoading)
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );

  if (isError)
    return (
      <EmptyState
        icon={Activity}
        title="Couldn't load activity"
        description="Something went wrong reaching the server."
        action={
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        }
      />
    );

  if (logs.length === 0)
    return (
      <EmptyState
        icon={Activity}
        title="No activity yet"
        description="Actions across this project will appear here."
      />
    );

  return (
    <ol className="relative space-y-4 border-l border-border pl-5">
      {logs.map((a) => {
        const actor = userDisplayName(userMap.get(a.userId ?? ''));
        return (
          <li key={a.id} className="relative text-sm">
            <span className="absolute -left-[1.4rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-surface bg-primary" />
            <div className="flex flex-wrap items-center gap-1.5">
              <Avatar size="sm" name={actor} />
              <span className="font-medium text-foreground">{actor}</span>
              <span className="text-muted-foreground">{humanizeAction(a.action)}</span>
            </div>
            {a.dataJson && (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.dataJson}</p>
            )}
            <p className="mt-0.5 text-xs text-muted-foreground">
              {relTime(a.timestamp)} · {absTime(a.timestamp)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

/** Project-level file attachments with upload/download. Wire as a "Files" tab. */
export function ProjectFilesTab({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const canUpload = hasPermission('DevTracker.Collaboration.Attachments.Create');
  const canDelete = hasPermission('DevTracker.Collaboration.Attachments.Delete');

  const { data, isLoading, isError, refetch } = useEntityAttachments(PROJECT, projectId);
  const upload = useUploadEntityAttachment(PROJECT, projectId);
  const del = useDeleteEntityAttachment(PROJECT, projectId);
  const download = useDownloadAttachment();
  const fileRef = useRef<HTMLInputElement>(null);

  const attachments = data?.items ?? [];

  return (
    <div className="space-y-4">
      {canUpload && (
        <>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload.mutate(file);
              e.target.value = '';
            }}
          />
          <Button
            variant="outline"
            onClick={() => fileRef.current?.click()}
            isLoading={upload.isPending}
          >
            <Upload className="h-4 w-4" /> Upload file
          </Button>
        </>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={Paperclip}
          title="Couldn't load files"
          description="Something went wrong reaching the server."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : attachments.length === 0 ? (
        <EmptyState
          icon={Paperclip}
          title="No files"
          description="Upload files to attach them to this project."
        />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-3 py-2">
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">{a.fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {(a.sizeBytes / 1024).toFixed(1)} KB · {relTime(a.creationTime)}
                </p>
              </div>
              <button
                onClick={() => download.mutate(a.id)}
                className="text-muted-foreground hover:text-primary"
                aria-label="Download"
              >
                <Download className="h-4 w-4" />
              </button>
              {canDelete && (
                <button
                  onClick={() => del.mutate(a.id)}
                  className="text-muted-foreground hover:text-danger"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
