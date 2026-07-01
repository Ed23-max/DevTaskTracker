import { useState } from 'react';
import { format } from 'date-fns';
import {
  Bug,
  CheckCircle2,
  Eye,
  EyeOff,
  Handshake,
  Send,
  ShieldCheck,
  Stamp,
} from 'lucide-react';
import { Avatar, Button, Spinner } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/auth-context';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { CompletionIndicators } from './CompletionIndicators';
import {
  useAgreeEstimate,
  useMarkDeveloperComplete,
  usePoSignOff,
  useProposeEstimate,
  useQaFeedback,
  useQaReject,
  useQaVerify,
  useSetClientVisible,
} from './hooks';
import { WORKFLOW_POLICIES, formatMinutes } from './constants';
import { WorkItemStatus, type WorkItemDto } from './types';

function abs(iso: string | null): string {
  if (!iso) return '';
  try {
    return format(new Date(iso), 'PP p');
  } catch {
    return '';
  }
}

/** Number input parsed to a non-negative integer count of minutes. */
function parseMinutes(v: string): number | null {
  const n = Number(v);
  return v.trim() === '' || Number.isNaN(n) || n < 0 ? null : Math.round(n);
}

const inputCls =
  'h-9 w-28 rounded-md border border-border bg-input px-3 text-sm text-foreground';

/**
 * Two-sided completion + QA/PO workflow, estimate negotiation and QA-feedback
 * history for a work item. Rendered prominently at the top of the drawer body.
 */
export function WorkItemWorkflow({ item }: { item: WorkItemDto }) {
  const { hasPermission } = useAuth();

  const markDev = useMarkDeveloperComplete();
  const qaVerify = useQaVerify();
  const qaReject = useQaReject();
  const poSignOff = usePoSignOff();
  const setClientVisible = useSetClientVisible();

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectText, setRejectText] = useState('');

  const canDev = hasPermission(WORKFLOW_POLICIES.markDeveloperComplete);
  const canQaVerify = hasPermission(WORKFLOW_POLICIES.qaVerify);
  const canQaReject = hasPermission(WORKFLOW_POLICIES.qaReject);
  const canPo = hasPermission(WORKFLOW_POLICIES.poSignOff);
  const canClientVisible = hasPermission(WORKFLOW_POLICIES.setClientVisible);

  // Sensible-state gates (the backend enforces the authoritative rules).
  const inQaPipeline =
    item.status === WorkItemStatus.ReadyForTesting ||
    item.status === WorkItemStatus.InQa;
  const showMarkDev = canDev && !item.developerComplete;
  // QA can verify or reject any item that has reached the QA pipeline, whether or not
  // the developer formally marked it developer-complete — the backend treats QA's
  // verdict as independent (QaVerify -> QA Certified, QaReject -> bounce to In Dev).
  const showQaVerify = canQaVerify && !item.qaVerified && inQaPipeline;
  const showQaReject = canQaReject && !item.qaVerified && inQaPipeline;
  const showPo = canPo && item.qaVerified && !item.poSignedOff;

  const hasAnyAction =
    showMarkDev || showQaVerify || showQaReject || showPo || canClientVisible;

  function submitReject() {
    const feedback = rejectText.trim();
    if (!feedback) return;
    qaReject.mutate(
      { id: item.id, feedback },
      {
        onSuccess: () => {
          setRejectOpen(false);
          setRejectText('');
        },
      },
    );
  }

  return (
    <section className="space-y-4 border-b border-border bg-muted/30 p-4">
      {/* Two-sided completion snapshot */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Completion
        </h3>
        <CompletionIndicators item={item} labeled showClientVisible />
      </div>

      {/* Workflow action buttons */}
      {hasAnyAction && (
        <div className="flex flex-wrap gap-2">
          {showMarkDev && (
            <Button
              size="sm"
              variant="outline"
              isLoading={markDev.isPending}
              onClick={() => markDev.mutate({ id: item.id })}
            >
              <CheckCircle2 className="h-4 w-4" /> Mark developer-complete
            </Button>
          )}
          {showQaVerify && (
            <Button
              size="sm"
              isLoading={qaVerify.isPending}
              onClick={() => qaVerify.mutate({ id: item.id })}
            >
              <ShieldCheck className="h-4 w-4" /> QA verify
            </Button>
          )}
          {showQaReject && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => setRejectOpen((o) => !o)}
            >
              <Bug className="h-4 w-4" /> QA reject (bug)
            </Button>
          )}
          {showPo && (
            <Button
              size="sm"
              isLoading={poSignOff.isPending}
              onClick={() => poSignOff.mutate({ id: item.id })}
            >
              <Stamp className="h-4 w-4" /> PO sign off
            </Button>
          )}
          {canClientVisible && (
            <Button
              size="sm"
              variant="outline"
              isLoading={setClientVisible.isPending}
              onClick={() =>
                setClientVisible.mutate({ id: item.id, visible: !item.clientVisible })
              }
            >
              {item.clientVisible ? (
                <>
                  <EyeOff className="h-4 w-4" /> Make internal
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" /> Make client-visible
                </>
              )}
            </Button>
          )}
        </div>
      )}

      {/* QA reject requires feedback */}
      {rejectOpen && showQaReject && (
        <div className="space-y-2 rounded-md border border-danger/40 bg-danger/5 p-3">
          <label className="text-xs font-medium text-danger">
            Bug feedback (required) — this returns the item to the developer
          </label>
          <textarea
            rows={3}
            autoFocus
            value={rejectText}
            onChange={(e) => setRejectText(e.target.value)}
            placeholder="Describe what failed so the developer can fix it…"
            className="w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setRejectOpen(false);
                setRejectText('');
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              variant="danger"
              isLoading={qaReject.isPending}
              disabled={!rejectText.trim()}
              onClick={submitReject}
            >
              <Bug className="h-4 w-4" /> Reject &amp; bounce back
            </Button>
          </div>
        </div>
      )}

      <EstimateNegotiation item={item} />

      <QaFeedbackHistory workItemId={item.id} />
    </section>
  );
}

// --- Estimate negotiation ----------------------------------------------------

function EstimateNegotiation({ item }: { item: WorkItemDto }) {
  const { hasPermission } = useAuth();
  const userMap = useUserMap();
  const propose = useProposeEstimate();
  const agree = useAgreeEstimate();

  const canPropose = hasPermission(WORKFLOW_POLICIES.proposeEstimate);
  const canAgree = hasPermission(WORKFLOW_POLICIES.agreeEstimate);

  const [proposeVal, setProposeVal] = useState('');
  const [agreeVal, setAgreeVal] = useState('');

  function nameOf(id: string | null): string {
    return id ? userDisplayName(userMap.get(id)) : 'someone';
  }

  function submitPropose() {
    const minutes = parseMinutes(proposeVal);
    if (minutes == null) return;
    propose.mutate({ id: item.id, minutes }, { onSuccess: () => setProposeVal('') });
  }
  function submitAgree() {
    const minutes = parseMinutes(agreeVal);
    if (minutes == null) return;
    agree.mutate({ id: item.id, minutes }, { onSuccess: () => setAgreeVal('') });
  }

  return (
    <div className="space-y-3 rounded-md border border-border bg-surface p-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Estimate negotiation
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {/* Proposed (technical owns the proposal) */}
        <div className="rounded-md border border-border p-2.5">
          <p className="text-xs text-muted-foreground">Proposed</p>
          <p className="text-lg font-semibold text-foreground">
            {formatMinutes(item.proposedEstimateMinutes)}
          </p>
          {item.proposedEstimateMinutes != null && (
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              by {nameOf(item.proposedBy)}
              {item.proposedAt ? ` · ${abs(item.proposedAt)}` : ''}
            </p>
          )}
          {canPropose && (
            <div className="mt-2 flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                value={proposeVal}
                onChange={(e) => setProposeVal(e.target.value)}
                placeholder="min"
                className={inputCls}
              />
              <Button
                size="sm"
                variant="outline"
                isLoading={propose.isPending}
                disabled={parseMinutes(proposeVal) == null}
                onClick={submitPropose}
              >
                <Send className="h-3.5 w-3.5" /> Propose
              </Button>
            </div>
          )}
        </div>

        {/* Agreed (project office negotiates and agrees) */}
        <div className="rounded-md border border-border p-2.5">
          <p className="text-xs text-muted-foreground">Agreed</p>
          <p className="text-lg font-semibold text-foreground">
            {formatMinutes(item.agreedEstimateMinutes)}
          </p>
          {item.agreedEstimateMinutes != null && (
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              by {nameOf(item.agreedBy)}
              {item.agreedAt ? ` · ${abs(item.agreedAt)}` : ''}
            </p>
          )}
          {canAgree && (
            <div className="mt-2 flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                value={agreeVal}
                onChange={(e) => setAgreeVal(e.target.value)}
                placeholder="min"
                className={inputCls}
              />
              <Button
                size="sm"
                variant="outline"
                isLoading={agree.isPending}
                disabled={parseMinutes(agreeVal) == null}
                onClick={submitAgree}
              >
                <Handshake className="h-3.5 w-3.5" /> Agree
              </Button>
            </div>
          )}
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        These are the negotiated <em>plan</em>. Actual tracking (original / remaining /
        time-spent) is edited in the details below and kept separate.
      </p>
    </div>
  );
}

// --- QA feedback history -----------------------------------------------------

function QaFeedbackHistory({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useQaFeedback(workItemId);
  const userMap = useUserMap();

  const feedback = [...(data ?? [])].sort(
    (a, b) => new Date(b.creationTime).getTime() - new Date(a.creationTime).getTime(),
  );

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Spinner className="h-4 w-4 text-primary" />
      </div>
    );
  }
  if (feedback.length === 0) return null;

  return (
    <div className="space-y-2 rounded-md border border-warning/40 bg-warning/5 p-3">
      <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-warning">
        <Bug className="h-3.5 w-3.5" /> QA feedback / bug history
      </h3>
      <ul className="space-y-2">
        {feedback.map((f) => {
          const author = f.authorId
            ? userDisplayName(userMap.get(f.authorId))
            : 'QA';
          return (
            <li
              key={f.id}
              className={cn(
                'rounded-md border border-border bg-surface p-2.5 text-sm',
                f.resolved && 'opacity-60',
              )}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <Avatar size="sm" name={author} />
                <span className="font-medium text-foreground">{author}</span>
                <span className="text-xs text-muted-foreground">
                  {abs(f.creationTime)}
                </span>
                <span
                  className={cn(
                    'ml-auto rounded-full px-2 py-0.5 text-[10px] font-medium',
                    f.resolved
                      ? 'bg-success/10 text-success'
                      : 'bg-danger/10 text-danger',
                  )}
                >
                  {f.resolved ? 'Resolved' : 'Open'}
                </span>
              </div>
              {f.text && (
                <p className="mt-1 whitespace-pre-wrap text-foreground">{f.text}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
