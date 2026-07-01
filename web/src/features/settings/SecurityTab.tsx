import { useForm } from 'react-hook-form';
import { KeyRound, ShieldCheck, MonitorSmartphone } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
} from '@/components/ui';
import { toastError, toastSuccess } from '@/features/common';
import { Field, extractApiError } from './controls';
import { useChangePassword, useProfile } from './hooks';

interface FormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/** Change-password panel via /account/my-profile/change-password. */
export function SecurityTab() {
  const profile = useProfile();
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const hasPassword = profile.data?.hasPassword ?? true;

  const onSubmit = handleSubmit((values) => {
    change.mutate(
      {
        currentPassword: hasPassword ? values.currentPassword : null,
        newPassword: values.newPassword,
      },
      {
        onSuccess: () => {
          toastSuccess('Password changed');
          reset();
        },
        onError: (error) => toastError('Could not change password', extractApiError(error)),
      },
    );
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" />
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="max-w-md space-y-4">
            {hasPassword && (
              <Field
                label="Current password"
                htmlFor="currentPassword"
                required
                error={errors.currentPassword?.message}
              >
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  {...register('currentPassword', {
                    required: 'Enter your current password',
                  })}
                />
              </Field>
            )}

            <Field
              label="New password"
              htmlFor="newPassword"
              required
              error={errors.newPassword?.message}
            >
              <Input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                {...register('newPassword', {
                  required: 'Enter a new password',
                  minLength: { value: 6, message: 'Use at least 6 characters' },
                })}
              />
            </Field>

            <Field
              label="Confirm new password"
              htmlFor="confirmPassword"
              required
              error={errors.confirmPassword?.message}
            >
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register('confirmPassword', {
                  required: 'Confirm your new password',
                  validate: (v) => v === watch('newPassword') || 'Passwords do not match',
                })}
              />
            </Field>

            <div className="flex justify-end">
              <Button type="submit" isLoading={change.isPending}>
                <ShieldCheck className="h-4 w-4" /> Update password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <MonitorSmartphone className="h-4 w-4 text-muted-foreground" />
          <CardTitle>Active sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Session listing and revocation are not available: the backend exposes no
            session-management endpoint (no <code>/api/account/sessions</code> in the
            API surface). Signing out clears this device only.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
