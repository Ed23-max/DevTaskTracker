import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  MoreVertical,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  Workflow,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  Dropdown,
  DropdownItem,
  DropdownSeparator,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { toastError, toastSuccess } from '@/features/common';
import { useAuth } from '@/features/auth/auth-context';
import { ContextResourcesModal } from '@/features/attachments';
import { ProcessModuleModal } from './ProcessModuleModal';
import { useUserMap } from './useUsers';
import {
  useDeleteProcess,
  useProcesses,
  useSaveProcess,
  useSetProcessStatus,
} from './hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
  ContainerStatus,
  userDisplayName,
  type ProcessDto,
} from './types';

/** Full CRUD + archive/reorder for the processes of a single project. */
export function ProcessesPanel({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.Processes.Create');
  const canEdit = hasPermission('DevTracker.Hierarchy.Processes.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.Processes.Delete');
  const canArchive = hasPermission('DevTracker.Hierarchy.Processes.Archive');
  const canRestore = hasPermission('DevTracker.Hierarchy.Processes.Restore');
  const canViewResources =
    hasPermission('DevTracker.Collaboration.Attachments') ||
    hasPermission('DevTracker.Collaboration.ReferenceLinks');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProcessDto | null>(null);
  const [resourcesTarget, setResourcesTarget] = useState<ProcessDto | null>(null);

  const processes = useProcesses(projectId);
  const del = useDeleteProcess(projectId);
  const save = useSaveProcess();
  const setStatus = useSetProcessStatus(projectId);
  const userMap = useUserMap();

  const items = [...(processes.data?.items ?? [])].sort((a, b) => a.order - b.order);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(pr: ProcessDto) {
    setEditing(pr);
    setModalOpen(true);
  }
  function handleDelete(pr: ProcessDto) {
    if (window.confirm(`Delete process "${pr.title}"? This cannot be undone.`)) {
      del.mutate(pr.id, {
        onSuccess: () => toastSuccess('Process deleted'),
        onError: () => toastError('Failed to delete process'),
      });
    }
  }
  function archive(pr: ProcessDto, status: ContainerStatus) {
    setStatus.mutate(
      { item: pr, status },
      {
        onSuccess: () =>
          toastSuccess(
            status === ContainerStatus.Archived ? 'Process archived' : 'Process restored',
          ),
        onError: () => toastError('Failed to update process'),
      },
    );
  }
  function persistOrder(pr: ProcessDto, order: number) {
    return save.mutateAsync({
      id: pr.id,
      dto: {
        projectId,
        title: pr.title ?? '',
        description: pr.description,
        ownerId: pr.ownerId,
        status: pr.status,
        order,
      },
    });
  }
  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    // Renumber to sequential positions; persist only the entries that changed.
    const changed = reordered.filter((pr, i) => pr.order !== i);
    try {
      await Promise.all(changed.map((pr) => persistOrder(pr, reordered.indexOf(pr))));
      toastSuccess('Order updated');
    } catch {
      toastError('Failed to reorder processes');
    }
  }

  if (processes.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (processes.isError) {
    return (
      <EmptyState
        icon={Workflow}
        title="Couldn't load processes"
        description="Something went wrong reaching the server."
        action={
          <Button variant="outline" onClick={() => processes.refetch()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div>
      {canCreate && (
        <div className="mb-4 flex justify-end">
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Process
          </Button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Workflow}
          title="No processes yet"
          description="Processes represent workflow phases within this project."
          action={
            canCreate && (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> New process
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((pr, index) => {
            const archived = pr.status === ContainerStatus.Archived;
            return (
              <Card key={pr.id}>
                <CardContent className="flex items-center gap-3 p-4">
                  {canEdit && (
                    <div className="flex flex-col">
                      <button
                        type="button"
                        disabled={index === 0 || save.isPending}
                        onClick={() => move(index, -1)}
                        className="rounded p-0.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === items.length - 1 || save.isPending}
                        onClick={() => move(index, 1)}
                        className="rounded p-0.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
                        aria-label="Move down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold text-foreground">{pr.title}</h3>
                      <Badge variant={CONTAINER_STATUS_VARIANTS[pr.status]}>
                        {CONTAINER_STATUS_LABELS[pr.status]}
                      </Badge>
                    </div>
                    {pr.description && (
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {pr.description}
                      </p>
                    )}
                  </div>

                  {pr.ownerId && (
                    <Avatar size="sm" name={userDisplayName(userMap.get(pr.ownerId))} />
                  )}

                  {canViewResources && (
                    <button
                      onClick={() => setResourcesTarget(pr)}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                      aria-label="Process resources"
                      title="Attachments & reference links"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                  )}

                  {(canEdit || canDelete || canArchive || canRestore) && (
                    <Dropdown
                      trigger={({ toggle }) => (
                        <button
                          onClick={toggle}
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                          aria-label="Process actions"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      )}
                    >
                      {({ close }) => (
                        <>
                          {canEdit && (
                            <DropdownItem
                              onClick={() => {
                                close();
                                openEdit(pr);
                              }}
                            >
                              <Pencil className="h-4 w-4" /> Edit
                            </DropdownItem>
                          )}
                          {!archived && canArchive && (
                            <DropdownItem
                              onClick={() => {
                                close();
                                archive(pr, ContainerStatus.Archived);
                              }}
                            >
                              <Archive className="h-4 w-4" /> Archive
                            </DropdownItem>
                          )}
                          {archived && canRestore && (
                            <DropdownItem
                              onClick={() => {
                                close();
                                archive(pr, ContainerStatus.Active);
                              }}
                            >
                              <ArchiveRestore className="h-4 w-4" /> Restore
                            </DropdownItem>
                          )}
                          {canDelete && (
                            <>
                              <DropdownSeparator />
                              <DropdownItem
                                className="text-danger"
                                onClick={() => {
                                  close();
                                  handleDelete(pr);
                                }}
                              >
                                <Trash2 className="h-4 w-4" /> Delete
                              </DropdownItem>
                            </>
                          )}
                        </>
                      )}
                    </Dropdown>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <ProcessModuleModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          kind="process"
          projectId={projectId}
          process={editing}
        />
      )}

      {resourcesTarget && (
        <ContextResourcesModal
          open
          onClose={() => setResourcesTarget(null)}
          entityType="Process"
          entityId={resourcesTarget.id}
          title={resourcesTarget.title ?? 'Process'}
          showReferences
        />
      )}
    </div>
  );
}
