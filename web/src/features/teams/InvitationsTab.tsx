import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Ban, Check, Copy, Link2, Mail, Plus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Modal,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { UserPicker, toastError, toastSuccess } from '@/features/common';
import { AsyncSection } from './AsyncSection';
import {
  INVITATION_STATUS_META,
  type CreateInvitationDto,
  type InvitationDto,
  type PagedResult,
} from './types';

interface InviteForm {
  email: string;
  validForDays: number;
  projectId: string;
  teamId: string;
}

function formatDate(value: string): string {
  try {
    return format(parseISO(value), 'MMM d, yyyy');
  } catch {
    return value;
  }
}

/** Builds the public accept link surfaced to the inviter (email is dev-only). */
function acceptLink(token: string): string {
  return `${window.location.origin}/accept?token=${encodeURIComponent(token)}`;
}

export function InvitationsTab() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Organization.Invitations.Create');
  const canRevoke = hasPermission('DevTracker.Organization.Invitations.Revoke');
  const [open, setOpen] = useState(false);
  const [invitedUserId, setInvitedUserId] = useState<string | null>(null);
  const [created, setCreated] = useState<InvitationDto | null>(null);
  const [copied, setCopied] = useState(false);

  const query = useQuery({
    queryKey: ['invitations'],
    queryFn: () =>
      api.get<PagedResult<InvitationDto>>('/app/invitation', {
        params: { MaxResultCount: 100 },
      }),
  });

  const invitations = query.data?.items ?? [];

  const { register, handleSubmit, reset, formState } = useForm<InviteForm>({
    defaultValues: { email: '', validForDays: 7, projectId: '', teamId: '' },
  });

  function closeModal() {
    setOpen(false);
    setCreated(null);
    setCopied(false);
    setInvitedUserId(null);
    reset();
  }

  const createMutation = useMutation({
    mutationFn: (values: InviteForm) => {
      const body: CreateInvitationDto = {
        email: values.email.trim(),
        validForDays: Number(values.validForDays) || null,
        projectId: values.projectId.trim() || null,
        teamId: values.teamId.trim() || null,
        invitedUserId: invitedUserId || null,
      };
      return api.post<InvitationDto>('/app/invitation', body);
    },
    onSuccess: (invitation) => {
      setCreated(invitation);
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
    onError: () => toastError('Could not create the invitation.'),
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) =>
      api.post<InvitationDto>(`/app/invitation/${id}/revoke`),
    onSuccess: () => {
      toastSuccess('Invitation revoked.');
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
    onError: () => toastError('Could not revoke the invitation.'),
  });

  async function copyLink(token: string) {
    try {
      await navigator.clipboard.writeText(acceptLink(token));
      setCopied(true);
      toastSuccess('Invite link copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toastError('Copy failed — select and copy the link manually.');
    }
  }

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => {
              setCreated(null);
              setInvitedUserId(null);
              reset();
              setOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> New invitation
          </Button>
        </div>
      )}

      <AsyncSection
        isLoading={query.isLoading}
        isError={query.isError}
        isEmpty={invitations.length === 0}
        onRetry={() => query.refetch()}
        emptyIcon={Mail}
        emptyTitle="No invitations"
        emptyDescription="Invite people by email to join a project or team."
      >
        <div className="space-y-2">
          {invitations.map((inv) => {
            const meta = INVITATION_STATUS_META[inv.status] ?? {
              label: 'Unknown',
              variant: 'default' as const,
            };
            const isPending = inv.status === 0;
            return (
              <Card key={inv.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {inv.email ?? '—'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Expires {formatDate(inv.expiresAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                    {isPending && inv.token && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyLink(inv.token as string)}
                        title="Copy invite link"
                      >
                        <Link2 className="h-4 w-4" /> Copy link
                      </Button>
                    )}
                    {canRevoke && isPending && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => revokeMutation.mutate(inv.id)}
                        isLoading={
                          revokeMutation.isPending &&
                          revokeMutation.variables === inv.id
                        }
                      >
                        <Ban className="h-4 w-4" /> Revoke
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </AsyncSection>

      <Modal
        open={open}
        onClose={closeModal}
        title={created ? 'Invitation created' : 'New invitation'}
        description={
          created
            ? 'Share this link with the invitee (email delivery is dev-only).'
            : 'Send an invitation by email.'
        }
      >
        {created ? (
          <div className="space-y-4 p-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Invite link
              </label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={created.token ? acceptLink(created.token) : ''}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    created.token && copyLink(created.token)
                  }
                  disabled={!created.token}
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                The invitee opens this link to accept and join.
              </p>
            </div>
            <div className="flex justify-end">
              <Button type="button" onClick={closeModal}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((values) => createMutation.mutate(values))}
            className="space-y-4 p-5"
          >
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                type="email"
                invalid={!!formState.errors.email}
                placeholder="person@example.com"
                {...register('email', { required: true })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Existing user (optional)
              </label>
              <UserPicker
                value={invitedUserId}
                onChange={setInvitedUserId}
                placeholder="Link to a directory user…"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Valid for (days)
                </label>
                <Input
                  type="number"
                  min={1}
                  {...register('validForDays', { valueAsNumber: true })}
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Project ID
              </label>
              <Input placeholder="Optional" {...register('projectId')} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Team ID
              </label>
              <Input placeholder="Optional" {...register('teamId')} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" isLoading={createMutation.isPending}>
                Send invite
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
