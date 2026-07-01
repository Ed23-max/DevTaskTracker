import { useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Download, Paperclip, Trash2, Upload } from 'lucide-react';
import { Button, EmptyState, Spinner } from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import {
  useDeleteEntityAttachment,
  useDownloadAttachment,
  useEntityAttachments,
  useUploadEntityAttachment,
} from '@/features/workitems/hooks';

function relTime(iso: string) {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return '';
  }
}

/**
 * Reusable file-attachments panel for any polymorphic entity
 * (WorkItem, Process, Module, Project, …). Uploads, lists, downloads and
 * deletes via the generic `/api/app/attachment` endpoints. Gated on
 * `DevTracker.Collaboration.Attachments.*`.
 */
export function AttachmentsPanel({
  entityType,
  entityId,
}: {
  entityType: string;
  entityId: string;
}) {
  const { hasPermission } = useAuth();
  const canView = hasPermission('DevTracker.Collaboration.Attachments');
  const canUpload = hasPermission('DevTracker.Collaboration.Attachments.Create');
  const canDelete = hasPermission('DevTracker.Collaboration.Attachments.Delete');

  const { data, isLoading, isError, refetch } = useEntityAttachments(
    entityType,
    entityId,
    canView,
  );
  const upload = useUploadEntityAttachment(entityType, entityId);
  const del = useDeleteEntityAttachment(entityType, entityId);
  const download = useDownloadAttachment();
  const fileRef = useRef<HTMLInputElement>(null);

  const attachments = data?.items ?? [];

  if (!canView) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        You don&apos;t have access to attachments.
      </p>
    );
  }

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
            size="sm"
            onClick={() => fileRef.current?.click()}
            isLoading={upload.isPending}
          >
            <Upload className="h-4 w-4" /> Upload file
          </Button>
        </>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={Paperclip}
          title="Couldn't load files"
          description="Something went wrong reaching the server."
          className="py-8"
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : attachments.length === 0 ? (
        <EmptyState
          icon={Paperclip}
          title="No attachments"
          description="Upload files to give the assignee the context they need."
          className="py-8"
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
