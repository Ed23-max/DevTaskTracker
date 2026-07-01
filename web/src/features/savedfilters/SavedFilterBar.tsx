import { useState } from 'react';
import { Bookmark, Check, Plus, Share2, Trash2 } from 'lucide-react';
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  Input,
  Modal,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import { toastError, toastSuccess } from '@/features/common';
import { useDeleteFilter, useSaveFilter, useSavedFilters } from './hooks';
import type { SavedFilterDto } from './types';

interface SavedFilterBarProps<T> {
  /** Logical entity these filters apply to, e.g. "Reports". */
  entityType: string;
  /** Current, JSON-serializable filter state to save. */
  current: T;
  /** Apply a previously-saved filter's parsed state. */
  onApply: (value: T) => void;
  className?: string;
}

/**
 * Reusable saved-views bar: apply / delete existing saved filters and save the
 * current filter set. Mutating controls are gated on
 * `DevTracker.Engagement.SavedFilters.Manage`.
 */
export function SavedFilterBar<T>({
  entityType,
  current,
  onApply,
  className,
}: SavedFilterBarProps<T>) {
  const { user, hasPermission } = useAuth();
  const canManage = hasPermission('DevTracker.Engagement.SavedFilters.Manage');

  const filtersQuery = useSavedFilters(entityType);
  const saveMutation = useSaveFilter(entityType);
  const deleteMutation = useDeleteFilter(entityType);

  const [saveOpen, setSaveOpen] = useState(false);
  const [name, setName] = useState('');
  const [shared, setShared] = useState(false);

  const filters = filtersQuery.data ?? [];

  const applyFilter = (f: SavedFilterDto) => {
    if (!f.queryJson) return;
    try {
      onApply(JSON.parse(f.queryJson) as T);
    } catch {
      toastError('That saved filter could not be read.');
    }
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    saveMutation.mutate(
      {
        name: trimmed,
        entityType,
        queryJson: JSON.stringify(current),
        isShared: shared,
      },
      {
        onSuccess: () => {
          toastSuccess('Filter saved.');
          setSaveOpen(false);
          setName('');
          setShared(false);
        },
        onError: () => toastError('Could not save the filter.'),
      },
    );
  };

  const handleDelete = (f: SavedFilterDto) => {
    deleteMutation.mutate(f.id, {
      onSuccess: () => toastSuccess('Filter deleted.'),
      onError: () => toastError('Could not delete the filter.'),
    });
  };

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <Dropdown
          align="end"
          trigger={({ toggle }) => (
            <Button variant="outline" size="sm" onClick={toggle}>
              <Bookmark className="h-4 w-4" /> Saved views
              {filters.length > 0 && (
                <span className="ml-1 rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
                  {filters.length}
                </span>
              )}
            </Button>
          )}
        >
          {({ close }) => (
            <div className="w-72">
              <DropdownLabel>Saved filters</DropdownLabel>
              {filtersQuery.isLoading ? (
                <div className="px-3 py-2 text-sm text-muted-foreground">Loading…</div>
              ) : filtersQuery.isError ? (
                <div className="px-3 py-2 text-sm text-danger">
                  Could not load saved filters.
                </div>
              ) : filters.length === 0 ? (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  No saved filters yet.
                </div>
              ) : (
                filters.map((f) => {
                  const owned = f.userId === user?.id;
                  return (
                    <div
                      key={f.id}
                      className="flex items-center gap-1 rounded-md px-1 hover:bg-surface-hover"
                    >
                      <DropdownItem
                        className="flex-1 hover:bg-transparent"
                        onClick={() => {
                          applyFilter(f);
                          close();
                        }}
                      >
                        <Check className="h-4 w-4 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate">{f.name}</span>
                        {f.isShared && (
                          <Share2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        )}
                      </DropdownItem>
                      {canManage && owned && (
                        <button
                          type="button"
                          onClick={() => handleDelete(f)}
                          disabled={deleteMutation.isPending}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                          aria-label={`Delete ${f.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
              {canManage && (
                <>
                  <DropdownSeparator />
                  <DropdownItem
                    onClick={() => {
                      close();
                      setSaveOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" /> Save current view…
                  </DropdownItem>
                </>
              )}
            </div>
          )}
        </Dropdown>
      </div>

      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Save filter"
        description="Name this set of filters so you can re-apply it later."
      >
        <div className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Name
            </label>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. High-priority overdue"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={shared}
              onChange={(e) => setShared(e.target.checked)}
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
            />
            Share with the team
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSaveOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              isLoading={saveMutation.isPending}
              disabled={!name.trim()}
            >
              Save filter
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
