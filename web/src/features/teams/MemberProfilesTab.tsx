import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Gauge, Plus, Sparkles, UserCircle, X } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Modal,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { UserPicker, toastError } from '@/features/common';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { AsyncSection } from './AsyncSection';
import {
  AVAILABILITY_META,
  type AddMemberSkillDto,
  type CreateUpdateMemberProfileDto,
  type MemberProfileDto,
  type MemberWorkloadDto,
  type PagedResult,
} from './types';

/**
 * Small capacity-vs-assignment bar (audit L4). Load is expressed as a soft
 * ratio of assigned projects to a capacity-derived project ceiling
 * (~1 project per 8h/week), so the fill reflects real backend numbers.
 */
function WorkloadBar({ userId }: { userId: string }) {
  const api = useApi();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['member-workload', userId],
    queryFn: () =>
      api.get<MemberWorkloadDto>(`/app/member-profile/workload/${userId}`),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="mt-4 h-1.5 w-full animate-pulse rounded-full bg-muted" />
    );
  }
  if (isError || !data) return null;

  const capProjects = Math.max(1, Math.round(data.weeklyCapacityHours / 8));
  const ratio = capProjects > 0 ? data.assignedProjectCount / capProjects : 0;
  const pct = Math.min(100, Math.round(ratio * 100));
  const barColor =
    ratio >= 1 ? 'bg-danger' : ratio >= 0.7 ? 'bg-warning' : 'bg-success';

  return (
    <div className="mt-4">
      <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
        <span>Workload</span>
        <span>
          {data.assignedProjectCount} project
          {data.assignedProjectCount === 1 ? '' : 's'} ·{' '}
          {data.weeklyCapacityHours}h/wk
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${Math.max(pct, data.assignedProjectCount > 0 ? 6 : 0)}%` }}
        />
      </div>
    </div>
  );
}

interface ProfileForm {
  userId: string;
  headline: string;
  timeZone: string;
  weeklyCapacityHours: number;
  availability: number;
}

interface SkillForm {
  name: string;
  level: number;
}

export function MemberProfilesTab() {
  const api = useApi();
  const queryClient = useQueryClient();
  const userMap = useUserMap();
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('DevTracker.Organization.MemberProfiles.Update');
  const canManageSkills = hasPermission(
    'DevTracker.Organization.MemberProfiles.ManageSkills',
  );
  const [profileOpen, setProfileOpen] = useState(false);
  const [skillsFor, setSkillsFor] = useState<MemberProfileDto | null>(null);

  const query = useQuery({
    queryKey: ['member-profiles'],
    queryFn: () =>
      api.get<PagedResult<MemberProfileDto>>('/app/member-profile', {
        params: { MaxResultCount: 100 },
      }),
  });

  const profiles = query.data?.items ?? [];

  const profileForm = useForm<ProfileForm>({
    defaultValues: {
      userId: '',
      headline: '',
      timeZone: '',
      weeklyCapacityHours: 40,
      availability: 0,
    },
  });

  const upsertMutation = useMutation({
    mutationFn: (values: ProfileForm) => {
      const body: CreateUpdateMemberProfileDto = {
        userId: values.userId.trim(),
        headline: values.headline.trim() || null,
        timeZone: values.timeZone.trim() || null,
        weeklyCapacityHours: Number(values.weeklyCapacityHours) || 0,
        availability: Number(values.availability),
      };
      return api.post<MemberProfileDto>('/app/member-profile/upsert', body);
    },
    onSuccess: () => {
      setProfileOpen(false);
      profileForm.reset();
      queryClient.invalidateQueries({ queryKey: ['member-profiles'] });
    },
    onError: () => toastError('Could not save the profile.'),
  });

  const skillForm = useForm<SkillForm>({
    defaultValues: { name: '', level: 3 },
  });

  const addSkillMutation = useMutation({
    mutationFn: ({ userId, values }: { userId: string; values: SkillForm }) => {
      const body: AddMemberSkillDto = {
        name: values.name.trim(),
        level: Number(values.level),
      };
      return api.post(`/app/member-profile/skill/${userId}`, body);
    },
    onSuccess: () => {
      skillForm.reset();
      queryClient.invalidateQueries({ queryKey: ['member-profiles'] });
    },
    onError: () => toastError('Could not add the skill.'),
  });

  // Skill removal keeps userId+skillId in the QUERY string per swagger
  // (DELETE /app/member-profile/skill?userId=&skillId=).
  const removeSkillMutation = useMutation({
    mutationFn: ({ userId, skillId }: { userId: string; skillId: string }) =>
      api.delete('/app/member-profile/skill', {
        params: { userId, skillId },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['member-profiles'] }),
    onError: () => toastError('Could not remove the skill.'),
  });

  const activeProfile = skillsFor
    ? profiles.find((p) => p.id === skillsFor.id) ?? skillsFor
    : null;

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => {
              profileForm.reset();
              setProfileOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Upsert profile
          </Button>
        </div>
      )}

      <AsyncSection
        isLoading={query.isLoading}
        isError={query.isError}
        isEmpty={profiles.length === 0}
        onRetry={() => query.refetch()}
        emptyIcon={UserCircle}
        emptyTitle="No member profiles"
        emptyDescription="Member profiles capture headline, timezone, availability, and skills."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {profiles.map((profile) => {
            const meta = AVAILABILITY_META[profile.availability] ?? {
              label: 'Unknown',
              variant: 'default' as const,
            };
            const skills = profile.skills ?? [];
            const memberName = userDisplayName(userMap.get(profile.userId));
            return (
              <Card key={profile.id}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <Avatar name={profile.headline ?? memberName} />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-foreground">
                        {profile.headline ?? 'No headline'}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {memberName}
                      </p>
                    </div>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {profile.timeZone || 'No timezone'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Gauge className="h-4 w-4" />
                      {profile.weeklyCapacityHours}h / week
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Skills
                      </span>
                      {canManageSkills && (
                        <button
                          onClick={() => {
                            skillForm.reset();
                            setSkillsFor(profile);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <Sparkles className="h-3 w-3" /> Manage
                        </button>
                      )}
                    </div>
                    {skills.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No skills listed.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((skill) => (
                          <Badge key={skill.id} variant="primary">
                            {skill.name}
                            <span className="ml-1 opacity-70">L{skill.level}</span>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <WorkloadBar userId={profile.userId} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </AsyncSection>

      {/* Upsert profile modal */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Member profile"
        description="Create or update a member's profile by user id."
      >
        <form
          onSubmit={profileForm.handleSubmit((values) =>
            upsertMutation.mutate(values),
          )}
          className="space-y-4 p-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              User
            </label>
            <input
              type="hidden"
              {...profileForm.register('userId', { required: true })}
            />
            <UserPicker
              value={profileForm.watch('userId') || null}
              onChange={(id) =>
                profileForm.setValue('userId', id ?? '', {
                  shouldValidate: true,
                })
              }
              placeholder="Select a user…"
            />
            {profileForm.formState.errors.userId && (
              <p className="mt-1 text-xs text-danger">Select a user.</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Headline
            </label>
            <Input
              placeholder="e.g. Senior Backend Engineer"
              {...profileForm.register('headline')}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Timezone
              </label>
              <Input
                placeholder="e.g. UTC+2"
                {...profileForm.register('timeZone')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Weekly capacity (h)
              </label>
              <Input
                type="number"
                min={0}
                {...profileForm.register('weeklyCapacityHours', {
                  valueAsNumber: true,
                })}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Availability
            </label>
            <select
              className="h-10 w-full appearance-none rounded-md border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              {...profileForm.register('availability', { valueAsNumber: true })}
            >
              {Object.entries(AVAILABILITY_META).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>
          {upsertMutation.isError && (
            <p className="text-sm text-danger">Could not save profile.</p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setProfileOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={upsertMutation.isPending}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      {/* Manage skills modal */}
      <Modal
        open={!!activeProfile}
        onClose={() => setSkillsFor(null)}
        title="Skills"
        description={activeProfile?.headline ?? undefined}
      >
        {activeProfile && (
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-1.5">
              {(activeProfile.skills ?? []).length === 0 && (
                <p className="text-sm text-muted-foreground">No skills yet.</p>
              )}
              {(activeProfile.skills ?? []).map((skill) => (
                <span
                  key={skill.id}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                >
                  {skill.name}
                  <span className="opacity-70">L{skill.level}</span>
                  <button
                    aria-label={`Remove ${skill.name}`}
                    onClick={() =>
                      removeSkillMutation.mutate({
                        userId: activeProfile.userId,
                        skillId: skill.id,
                      })
                    }
                    disabled={removeSkillMutation.isPending}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-primary/20 disabled:opacity-50"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <form
              onSubmit={skillForm.handleSubmit((values) =>
                addSkillMutation.mutate({
                  userId: activeProfile.userId,
                  values,
                }),
              )}
              className="space-y-3 border-t border-border pt-4"
            >
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Skill
                  </label>
                  <Input
                    invalid={!!skillForm.formState.errors.name}
                    placeholder="e.g. React"
                    {...skillForm.register('name', { required: true })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Level
                  </label>
                  <select
                    className="h-10 w-full appearance-none rounded-md border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                    {...skillForm.register('level', { valueAsNumber: true })}
                  >
                    {[1, 2, 3, 4, 5].map((l) => (
                      <option key={l} value={l}>
                        L{l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {addSkillMutation.isError && (
                <p className="text-sm text-danger">Could not add skill.</p>
              )}
              <Button
                type="submit"
                className="w-full"
                isLoading={addSkillMutation.isPending}
              >
                <Plus className="h-4 w-4" /> Add skill
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
