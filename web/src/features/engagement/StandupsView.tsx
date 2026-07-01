import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { AlertTriangle, CalendarDays, Send, Sun, Sunrise } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { useMemberLookup } from './useMemberLookup';
import type { StandupDto, SubmitStandupDto } from './types';

interface StandupFormValues {
  yesterday: string;
  today: string;
  blockers: string;
}

function safeDay(value: string): string {
  try {
    return format(parseISO(value), 'EEEE, MMM d');
  } catch {
    return value;
  }
}

export function StandupsView({ projectId }: { projectId: string }) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { user, hasPermission } = useAuth();
  const { nameFor } = useMemberLookup();
  const canSubmit = hasPermission('DevTracker.Engagement.Standups.Submit');
  // The team feed requires ViewAll (leads/PO). Gate the query and the section so
  // roles that can only submit their own standup don't hit a 403 error state.
  const canViewTeam = hasPermission('DevTracker.Engagement.Standups.ViewAll');

  // Team feed is a single-day view; default to today. The backend filters on the
  // exact date, so we always send it (H5).
  const [teamDate, setTeamDate] = useState<string>(() =>
    format(new Date(), 'yyyy-MM-dd'),
  );

  const mineQuery = useQuery({
    queryKey: ['standups', 'mine', projectId],
    queryFn: () => api.get<StandupDto[]>(`/app/standup/mine/${projectId}`),
  });

  const teamQuery = useQuery({
    queryKey: ['standups', 'team', projectId, teamDate],
    queryFn: () =>
      api.get<StandupDto[]>(`/app/standup/team/${projectId}`, {
        params: { date: teamDate },
      }),
    enabled: canViewTeam,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StandupFormValues>({
    defaultValues: { yesterday: '', today: '', blockers: '' },
  });

  const submitMutation = useMutation({
    mutationFn: (values: StandupFormValues) => {
      const body: SubmitStandupDto = {
        projectId,
        yesterday: values.yesterday.trim(),
        today: values.today.trim(),
        blockers: values.blockers.trim() || null,
      };
      return api.post<StandupDto>('/app/standup/submit', body);
    },
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ['standups', 'mine', projectId] });
      queryClient.invalidateQueries({ queryKey: ['standups', 'team', projectId] });
    },
  });

  // Single-day team feed: entries for the selected date, "You" first, then by name.
  const teamEntries = useMemo(() => {
    const entries = [...(teamQuery.data ?? [])];
    return entries.sort((a, b) => {
      if (a.userId === user?.id) return -1;
      if (b.userId === user?.id) return 1;
      return nameFor(a.userId).localeCompare(nameFor(b.userId));
    });
  }, [teamQuery.data, user?.id, nameFor]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Submit + My standups column */}
      <div className="space-y-6 lg:col-span-1">
        {canSubmit ? (
          <Card>
            <CardHeader>
              <CardTitle>Submit today's standup</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit((values) => submitMutation.mutate(values))}
                className="space-y-4"
              >
                <Field
                  label="Yesterday"
                  icon={<Sunrise className="h-4 w-4" />}
                  error={errors.yesterday?.message}
                >
                  <textarea
                    rows={3}
                    placeholder="What did you accomplish?"
                    className={textareaClass}
                    {...register('yesterday', {
                      required: 'Tell us what you did yesterday',
                    })}
                  />
                </Field>
                <Field
                  label="Today"
                  icon={<Sun className="h-4 w-4" />}
                  error={errors.today?.message}
                >
                  <textarea
                    rows={3}
                    placeholder="What are you working on today?"
                    className={textareaClass}
                    {...register('today', {
                      required: "Tell us today's plan",
                    })}
                  />
                </Field>
                <Field
                  label="Blockers"
                  icon={<AlertTriangle className="h-4 w-4" />}
                >
                  <textarea
                    rows={2}
                    placeholder="Anything in your way? (optional)"
                    className={textareaClass}
                    {...register('blockers')}
                  />
                </Field>
                {submitMutation.isError && (
                  <p className="text-sm text-danger">
                    Could not submit your standup. Please try again.
                  </p>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  isLoading={submitMutation.isPending}
                >
                  <Send className="h-4 w-4" /> Submit standup
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={Send}
                title="Read-only access"
                description="You don't have permission to submit standups for this project."
                className="border-0"
              />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>My standups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mineQuery.isLoading ? (
              <Loading />
            ) : mineQuery.isError ? (
              <ErrorNote onRetry={() => mineQuery.refetch()} />
            ) : (mineQuery.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No standups yet"
                description="Your submitted updates will appear here."
                className="border-0 bg-transparent py-8"
              />
            ) : (
              mineQuery.data!.map((s) => (
                <div
                  key={s.id}
                  className="rounded-lg border border-border p-3 text-sm"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium text-foreground">
                      {safeDay(s.date)}
                    </span>
                  </div>
                  <StandupBody standup={s} />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Team feed column (leads/PO only) */}
      {canViewTeam && (
      <div className="lg:col-span-2">
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Team feed</CardTitle>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              <span className="sr-only">Standup date</span>
              <input
                type="date"
                value={teamDate}
                max={format(new Date(), 'yyyy-MM-dd')}
                onChange={(e) => setTeamDate(e.target.value || format(new Date(), 'yyyy-MM-dd'))}
                className="h-9 rounded-md border border-border bg-input px-2.5 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary"
              />
            </label>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <CalendarDays className="h-3 w-3" /> {safeDay(teamDate)}
              </Badge>
              {!teamQuery.isLoading && !teamQuery.isError && (
                <span className="text-xs text-muted-foreground">
                  {teamEntries.length} update{teamEntries.length === 1 ? '' : 's'}
                </span>
              )}
            </div>
            {teamQuery.isLoading ? (
              <Loading />
            ) : teamQuery.isError ? (
              <ErrorNote onRetry={() => teamQuery.refetch()} />
            ) : teamEntries.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No team updates"
                description="No standups were submitted for this project on the selected day."
                className="border-0 bg-transparent py-10"
              />
            ) : (
              <div className="space-y-3">
                {teamEntries.map((s) => {
                  const name = s.userId === user?.id ? 'You' : nameFor(s.userId);
                  return (
                    <div
                      key={s.id}
                      className="flex gap-3 rounded-lg border border-border p-4"
                    >
                      <Avatar name={name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="mb-2 text-sm font-medium text-foreground">
                          {name}
                        </p>
                        <StandupBody standup={s} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      )}
    </div>
  );
}

const textareaClass =
  'flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary resize-y';

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

function StandupBody({ standup }: { standup: StandupDto }) {
  return (
    <dl className="space-y-1.5 text-sm">
      <Line term="Yesterday" tone="text-muted-foreground" value={standup.yesterday} />
      <Line term="Today" tone="text-muted-foreground" value={standup.today} />
      {standup.blockers && (
        <div className="flex gap-2">
          <dt className="shrink-0 font-medium text-warning">Blockers</dt>
          <dd className="text-foreground">{standup.blockers}</dd>
        </div>
      )}
    </dl>
  );
}

function Line({
  term,
  value,
  tone,
}: {
  term: string;
  value: string | null;
  tone: string;
}) {
  return (
    <div className="flex gap-2">
      <dt className={`shrink-0 font-medium ${tone}`}>{term}</dt>
      <dd className="text-foreground">{value?.trim() || '—'}</dd>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex items-center justify-center py-8 text-muted-foreground">
      <Spinner className="h-5 w-5" />
    </div>
  );
}

function ErrorNote({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <p className="text-sm text-danger">Something went wrong loading standups.</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
