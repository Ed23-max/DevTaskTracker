import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AxiosError } from 'axios';
import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { apiClient } from '@/lib/api-client';

type AcceptState = 'idle' | 'loading' | 'success' | 'expired' | 'error';

const EXPIRED_CODE = 'DevTracker.Organization:InvitationExpired';
const NOT_PENDING_CODE = 'DevTracker.Organization:InvitationNotPending';

function errorCodeOf(err: unknown): string | undefined {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | { error?: { code?: string } }
      | undefined;
    return data?.error?.code;
  }
  return undefined;
}

/**
 * PUBLIC invitation-accept landing (audit H7). The integrator routes this
 * OUTSIDE ProtectedRoute at `/accept`. It reads `?token=` and calls the
 * anonymous `POST /app/invitation/accept` endpoint.
 */
export function AcceptInvitationPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token');
  const [state, setState] = useState<AcceptState>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const attempted = useRef(false);

  async function accept() {
    if (!token) return;
    setState('loading');
    setMessage(null);
    try {
      // Token binds from the query string per swagger.
      await apiClient.post('/app/invitation/accept', null, {
        params: { token },
      });
      setState('success');
    } catch (err) {
      const code = errorCodeOf(err);
      if (code === EXPIRED_CODE) {
        setState('expired');
      } else if (code === NOT_PENDING_CODE) {
        setState('error');
        setMessage('This invitation has already been used or is no longer valid.');
      } else {
        setState('error');
        setMessage(
          'We could not accept this invitation. The link may be invalid.',
        );
      }
    }
  }

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    if (token) {
      void accept();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
              <path
                d="M11 10.5 6.5 15 11 19.5M21 10.5 25.5 15 21 19.5M18 8l-4 16"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Accept invitation
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Join your team on DevTracker
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
          {!token && (
            <div className="space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="font-medium text-foreground">Missing invite token</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This link is incomplete. Ask whoever invited you to resend the
                  invitation link.
                </p>
              </div>
              <Button className="w-full" onClick={() => navigate('/login')}>
                Go to sign in
              </Button>
            </div>
          )}

          {token && (state === 'loading' || state === 'idle') && (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Accepting your invitation…
              </p>
            </div>
          )}

          {token && state === 'success' && (
            <div className="space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Invitation accepted
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  You now have access. Sign in to get started.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button className="w-full" onClick={() => navigate('/login')}>
                  Sign in
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/')}
                >
                  Go to dashboard
                </Button>
              </div>
            </div>
          )}

          {token && state === 'expired' && (
            <div className="space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warning/10 text-warning">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="font-medium text-foreground">Invitation expired</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This invitation is no longer valid. Ask for a fresh invite
                  link.
                </p>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/login')}
              >
                Go to sign in
              </Button>
            </div>
          )}

          {token && state === 'error' && (
            <div className="space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  Could not accept invitation
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {message ?? 'Something went wrong. Please try again.'}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button className="w-full" onClick={() => void accept()}>
                  Try again
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/login')}
                >
                  Go to sign in
                </Button>
              </div>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          DevTracker Enterprise
        </p>
      </div>
    </div>
  );
}
