import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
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
  Input,
  Spinner,
} from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { WorkspaceModal } from '@/features/hierarchy/WorkspaceModal';
import { useDeleteWorkspace, useWorkspaces } from '@/features/hierarchy/hooks';
import { useUserMap } from '@/features/hierarchy/useUsers';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
  userDisplayName,
  type WorkspaceDto,
} from '@/features/hierarchy/types';

export function WorkspacesPage() {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.Workspaces.Create');
  const canEdit = hasPermission('DevTracker.Hierarchy.Workspaces.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.Workspaces.Delete');

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorkspaceDto | null>(null);

  const { data, isLoading, isError, refetch } = useWorkspaces({
    filter: search || undefined,
  });
  const del = useDeleteWorkspace();
  const userMap = useUserMap();

  const workspaces = data?.items ?? [];

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(ws: WorkspaceDto) {
    setEditing(ws);
    setModalOpen(true);
  }
  function handleDelete(ws: WorkspaceDto) {
    if (window.confirm(`Delete workspace "${ws.title}"? This cannot be undone.`)) {
      del.mutate(ws.id);
    }
  }

  return (
    <div>
      <PageHeader
        title="Workspaces"
        description="Organize teams, companies, and projects into isolated workspaces."
        actions={
          canCreate && (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New workspace
            </Button>
          )
        }
      />

      <div className="mb-5 max-w-sm">
        <Input
          leftIcon={<Search className="h-4 w-4" />}
          placeholder="Search workspaces…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={FolderGit2}
          title="Couldn't load workspaces"
          description="Something went wrong reaching the server."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : workspaces.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No workspaces yet"
          description="Create your first workspace to start organizing projects."
          action={
            canCreate && (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> New workspace
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((ws) => (
            <Card key={ws.id} className="group relative transition-shadow hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <Link to={`/workspaces/${ws.id}`} className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold text-white"
                      style={{ backgroundColor: ws.color || '#6366f1' }}
                    >
                      {(ws.title ?? '?').slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary">
                        {ws.title}
                      </h3>
                      {ws.slug && (
                        <p className="text-xs text-muted-foreground">/{ws.slug}</p>
                      )}
                    </div>
                  </Link>
                  {(canEdit || canDelete) && (
                    <Dropdown
                      trigger={({ toggle }) => (
                        <button
                          onClick={toggle}
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                          aria-label="Workspace actions"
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
                                openEdit(ws);
                              }}
                            >
                              <Pencil className="h-4 w-4" /> Edit
                            </DropdownItem>
                          )}
                          {canDelete && (
                            <>
                              <DropdownSeparator />
                              <DropdownItem
                                className="text-danger"
                                onClick={() => {
                                  close();
                                  handleDelete(ws);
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

                {ws.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                    {ws.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <Badge variant={CONTAINER_STATUS_VARIANTS[ws.status]}>
                    {CONTAINER_STATUS_LABELS[ws.status]}
                  </Badge>
                  {ws.ownerId && (
                    <div className="flex items-center gap-2">
                      <Avatar
                        size="sm"
                        name={userDisplayName(userMap.get(ws.ownerId))}
                      />
                      <span className="text-xs text-muted-foreground">
                        {userDisplayName(userMap.get(ws.ownerId))}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <WorkspaceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        workspace={editing}
      />
    </div>
  );
}
