import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Building2,
  MoreVertical,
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
import { useUserMap } from '@/features/hierarchy/useUsers';
import {
  useCompanies,
  useDeleteCompany,
  useSaveCompany,
} from '@/features/hierarchy/hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
  ContainerStatus,
  userDisplayName,
  type CompanyDto,
} from '@/features/hierarchy/types';
import { CompanyModal } from './CompanyModal';

/** Lists and manages companies belonging to a single workspace. */
export function CompaniesPanel({ workspaceId }: { workspaceId: string }) {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.Companies.Create');
  const canEdit = hasPermission('DevTracker.Hierarchy.Companies.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.Companies.Delete');
  const canArchive = hasPermission('DevTracker.Hierarchy.Companies.Archive');
  const canRestore = hasPermission('DevTracker.Hierarchy.Companies.Restore');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CompanyDto | null>(null);

  const { data, isLoading, isError, refetch } = useCompanies(workspaceId);
  const save = useSaveCompany();
  const del = useDeleteCompany();
  const userMap = useUserMap();

  const companies = data?.items ?? [];

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(c: CompanyDto) {
    setEditing(c);
    setModalOpen(true);
  }
  function handleDelete(c: CompanyDto) {
    if (window.confirm(`Delete company "${c.title}"? This cannot be undone.`)) {
      del.mutate(c.id, {
        onSuccess: () => toastSuccess('Company deleted'),
        onError: () => toastError('Failed to delete company'),
      });
    }
  }
  function setStatus(c: CompanyDto, status: ContainerStatus) {
    save.mutate(
      {
        id: c.id,
        dto: {
          workspaceId: c.workspaceId,
          title: c.title ?? '',
          description: c.description,
          industry: c.industry,
          ownerId: c.ownerId,
          status,
        },
      },
      {
        onSuccess: () =>
          toastSuccess(
            status === ContainerStatus.Archived ? 'Company archived' : 'Company restored',
          ),
        onError: () => toastError('Failed to update company'),
      },
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Companies own the projects delivered inside this workspace.
        </p>
        {canCreate && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Company
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={Building2}
          title="Couldn't load companies"
          description="Something went wrong reaching the server."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies yet"
          description="Create a company so you can start adding projects to this workspace."
          action={
            canCreate && (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> New company
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {companies.map((c) => {
            const archived = c.status === ContainerStatus.Archived;
            return (
              <Card key={c.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Building2 className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-semibold text-foreground">{c.title}</h3>
                        {c.industry && (
                          <p className="text-xs text-muted-foreground">{c.industry}</p>
                        )}
                      </div>
                    </div>
                    {(canEdit || canDelete || canArchive || canRestore) && (
                      <Dropdown
                        trigger={({ toggle }) => (
                          <button
                            onClick={toggle}
                            className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                            aria-label="Company actions"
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
                                  openEdit(c);
                                }}
                              >
                                <Pencil className="h-4 w-4" /> Edit
                              </DropdownItem>
                            )}
                            {!archived && canArchive && (
                              <DropdownItem
                                onClick={() => {
                                  close();
                                  setStatus(c, ContainerStatus.Archived);
                                }}
                              >
                                <Archive className="h-4 w-4" /> Archive
                              </DropdownItem>
                            )}
                            {archived && canRestore && (
                              <DropdownItem
                                onClick={() => {
                                  close();
                                  setStatus(c, ContainerStatus.Active);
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
                                    handleDelete(c);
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
                  </div>

                  {c.description && (
                    <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                      {c.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <Badge variant={CONTAINER_STATUS_VARIANTS[c.status]}>
                      {CONTAINER_STATUS_LABELS[c.status]}
                    </Badge>
                    {c.ownerId && (
                      <div className="flex items-center gap-2">
                        <Avatar size="sm" name={userDisplayName(userMap.get(c.ownerId))} />
                        <span className="text-xs text-muted-foreground">
                          {userDisplayName(userMap.get(c.ownerId))}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <CompanyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        workspaceId={workspaceId}
        company={editing}
      />
    </div>
  );
}
