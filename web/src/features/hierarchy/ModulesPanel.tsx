import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  Boxes,
  MoreVertical,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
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
  useDeleteModule,
  useModules,
  useProcesses,
  useSaveModule,
  useSetModuleStatus,
} from './hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
  ContainerStatus,
  userDisplayName,
  type ModuleDto,
} from './types';

/** Full CRUD + archive/reorder for the modules of a single project. */
export function ModulesPanel({ projectId }: { projectId: string }) {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.Modules.Create');
  const canEdit = hasPermission('DevTracker.Hierarchy.Modules.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.Modules.Delete');
  const canArchive = hasPermission('DevTracker.Hierarchy.Modules.Archive');
  const canRestore = hasPermission('DevTracker.Hierarchy.Modules.Restore');
  const canViewResources = hasPermission('DevTracker.Collaboration.Attachments');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ModuleDto | null>(null);
  const [resourcesTarget, setResourcesTarget] = useState<ModuleDto | null>(null);

  const modules = useModules(projectId);
  const processes = useProcesses(projectId);
  const del = useDeleteModule(projectId);
  const save = useSaveModule();
  const setStatus = useSetModuleStatus(projectId);
  const userMap = useUserMap();

  const processMap = new Map(
    (processes.data?.items ?? []).map((pr) => [pr.id, pr.title]),
  );
  const items = [...(modules.data?.items ?? [])].sort((a, b) => a.order - b.order);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(m: ModuleDto) {
    setEditing(m);
    setModalOpen(true);
  }
  function handleDelete(m: ModuleDto) {
    if (window.confirm(`Delete module "${m.title}"? This cannot be undone.`)) {
      del.mutate(m.id, {
        onSuccess: () => toastSuccess('Module deleted'),
        onError: () => toastError('Failed to delete module'),
      });
    }
  }
  function archive(m: ModuleDto, status: ContainerStatus) {
    setStatus.mutate(
      { item: m, status },
      {
        onSuccess: () =>
          toastSuccess(
            status === ContainerStatus.Archived ? 'Module archived' : 'Module restored',
          ),
        onError: () => toastError('Failed to update module'),
      },
    );
  }
  function persistOrder(m: ModuleDto, order: number) {
    return save.mutateAsync({
      id: m.id,
      dto: {
        projectId,
        processId: m.processId,
        title: m.title ?? '',
        description: m.description,
        ownerId: m.ownerId,
        status: m.status,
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
    const changed = reordered.filter((m, i) => m.order !== i);
    try {
      await Promise.all(changed.map((m) => persistOrder(m, reordered.indexOf(m))));
      toastSuccess('Order updated');
    } catch {
      toastError('Failed to reorder modules');
    }
  }

  if (modules.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (modules.isError) {
    return (
      <EmptyState
        icon={Boxes}
        title="Couldn't load modules"
        description="Something went wrong reaching the server."
        action={
          <Button variant="outline" onClick={() => modules.refetch()}>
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
            <Plus className="h-4 w-4" /> Module
          </Button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No modules yet"
          description="Modules group related work items under a process."
          action={
            canCreate && (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> New module
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((m, index) => {
            const archived = m.status === ContainerStatus.Archived;
            return (
              <Card key={m.id}>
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

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Boxes className="h-4 w-4" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold text-foreground">{m.title}</h3>
                      <Badge variant={CONTAINER_STATUS_VARIANTS[m.status]}>
                        {CONTAINER_STATUS_LABELS[m.status]}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {processMap.get(m.processId) ?? 'Unassigned process'}
                    </p>
                    {m.description && (
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {m.description}
                      </p>
                    )}
                  </div>

                  {m.ownerId && (
                    <Avatar size="sm" name={userDisplayName(userMap.get(m.ownerId))} />
                  )}

                  {canViewResources && (
                    <button
                      onClick={() => setResourcesTarget(m)}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                      aria-label="Module resources"
                      title="Attachments"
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
                          aria-label="Module actions"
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
                                openEdit(m);
                              }}
                            >
                              <Pencil className="h-4 w-4" /> Edit
                            </DropdownItem>
                          )}
                          {!archived && canArchive && (
                            <DropdownItem
                              onClick={() => {
                                close();
                                archive(m, ContainerStatus.Archived);
                              }}
                            >
                              <Archive className="h-4 w-4" /> Archive
                            </DropdownItem>
                          )}
                          {archived && canRestore && (
                            <DropdownItem
                              onClick={() => {
                                close();
                                archive(m, ContainerStatus.Active);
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
                                  handleDelete(m);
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
          kind="module"
          projectId={projectId}
          module={editing}
        />
      )}

      {resourcesTarget && (
        <ContextResourcesModal
          open
          onClose={() => setResourcesTarget(null)}
          entityType="Module"
          entityId={resourcesTarget.id}
          title={resourcesTarget.title ?? 'Module'}
          showReferences={false}
        />
      )}
    </div>
  );
}
