import { useState } from 'react';
import { ExternalLink, Link2, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, EmptyState, Input, Modal, Spinner } from '@/components/ui';
import { toastError, toastSuccess } from '@/features/common';
import { useAuth } from '@/features/auth/auth-context';
import {
  useDeleteReferenceLink,
  useReferenceLinks,
  useSaveReferenceLink,
} from './hooks';
import type { ReferenceLinkDto } from './types';

/**
 * External reference links (title + URL) for any polymorphic entity
 * (WorkItem, Process, …). List / add / edit / delete; each link opens in a new
 * tab. Distinct from item-to-item WorkItemLinks. Gated on
 * `DevTracker.Collaboration.ReferenceLinks.*`.
 */
export function ReferenceLinksPanel({
  entityType,
  entityId,
}: {
  entityType: string;
  entityId: string;
}) {
  const { hasPermission } = useAuth();
  const canView = hasPermission('DevTracker.Collaboration.ReferenceLinks');
  const canManage = hasPermission('DevTracker.Collaboration.ReferenceLinks.Manage');

  const { data, isLoading, isError, refetch } = useReferenceLinks(
    entityType,
    entityId,
    canView,
  );
  const del = useDeleteReferenceLink(entityType, entityId);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ReferenceLinkDto | null>(null);

  const links = data?.items ?? [];

  if (!canView) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        You don&apos;t have access to reference links.
      </p>
    );
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(l: ReferenceLinkDto) {
    setEditing(l);
    setFormOpen(true);
  }
  function handleDelete(l: ReferenceLinkDto) {
    if (window.confirm(`Remove reference "${l.title}"?`)) {
      del.mutate(l.id, {
        onSuccess: () => toastSuccess('Reference removed'),
        onError: () => toastError('Failed to remove reference'),
      });
    }
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add link
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={Link2}
          title="Couldn't load links"
          description="Something went wrong reaching the server."
          className="py-8"
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : links.length === 0 ? (
        <EmptyState
          icon={Link2}
          title="No reference links"
          description="Link out to docs, specs or designs so the assignee has context."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {links.map((l) => (
            <li key={l.id} className="flex items-center gap-3 px-3 py-2">
              <Link2 className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <a
                  href={l.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 truncate text-sm font-medium text-primary hover:underline"
                >
                  <span className="truncate">{l.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <p className="truncate text-xs text-muted-foreground">{l.url}</p>
              </div>
              {canManage && (
                <>
                  <button
                    onClick={() => openEdit(l)}
                    className="text-muted-foreground hover:text-primary"
                    aria-label="Edit link"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(l)}
                    className="text-muted-foreground hover:text-danger"
                    aria-label="Delete link"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {formOpen && (
        <ReferenceLinkFormModal
          entityType={entityType}
          entityId={entityId}
          editing={editing}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}

function ReferenceLinkFormModal({
  entityType,
  entityId,
  editing,
  onClose,
}: {
  entityType: string;
  entityId: string;
  editing: ReferenceLinkDto | null;
  onClose: () => void;
}) {
  const save = useSaveReferenceLink(entityType, entityId);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [url, setUrl] = useState(editing?.url ?? '');
  const [error, setError] = useState<string | null>(null);

  function isValidUrl(value: string) {
    try {
      const u = new URL(value);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function submit() {
    const t = title.trim();
    const u = url.trim();
    if (!t) {
      setError('A title is required.');
      return;
    }
    if (!isValidUrl(u)) {
      setError('Enter a valid http(s) URL.');
      return;
    }
    save.mutate(
      { id: editing?.id, dto: { entityType, entityId, title: t, url: u } },
      {
        onSuccess: () => {
          toastSuccess(editing ? 'Reference updated' : 'Reference added');
          onClose();
        },
        onError: () => toastError('Failed to save reference'),
      },
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Edit reference link' : 'Add reference link'}
      className="max-w-md"
    >
      <div className="space-y-4 p-5">
        <div className="space-y-1.5">
          <label htmlFor="ref-title" className="block text-sm font-medium text-foreground">
            Title<span className="ml-0.5 text-danger">*</span>
          </label>
          <Input
            id="ref-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. API spec"
            autoFocus
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ref-url" className="block text-sm font-medium text-foreground">
            URL<span className="ml-0.5 text-danger">*</span>
          </label>
          <Input
            id="ref-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            type="url"
          />
        </div>
        {error && <p className="text-xs text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} isLoading={save.isPending}>
            {editing ? 'Save' : 'Add'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
