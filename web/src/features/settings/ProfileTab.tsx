import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { UserRound } from 'lucide-react';
import { Avatar, Badge, Button, Card, CardContent, Input, Spinner } from '@/components/ui';
import { toastError, toastSuccess } from '@/features/common';
import { Field, extractApiError } from './controls';
import { useProfile, useUpdateProfile } from './hooks';

interface FormValues {
  name: string;
  surname: string;
  userName: string;
  email: string;
  phoneNumber: string;
}

/** Edit the current user's ABP account profile via /account/my-profile. */
export function ProfileTab() {
  const profile = useProfile();
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: { name: '', surname: '', userName: '', email: '', phoneNumber: '' },
  });

  useEffect(() => {
    if (!profile.data) return;
    reset({
      name: profile.data.name ?? '',
      surname: profile.data.surname ?? '',
      userName: profile.data.userName ?? '',
      email: profile.data.email ?? '',
      phoneNumber: profile.data.phoneNumber ?? '',
    });
  }, [profile.data, reset]);

  const onSubmit = handleSubmit((values) => {
    update.mutate(
      {
        userName: values.userName,
        email: values.email,
        name: values.name || null,
        surname: values.surname || null,
        phoneNumber: values.phoneNumber || null,
        concurrencyStamp: profile.data?.concurrencyStamp ?? null,
      },
      {
        onSuccess: () => toastSuccess('Profile updated'),
        onError: (error) => toastError('Update failed', extractApiError(error)),
      },
    );
  });

  if (profile.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (profile.isError || !profile.data) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          {extractApiError(profile.error, 'Could not load your profile.')}
        </CardContent>
      </Card>
    );
  }

  const p = profile.data;
  const displayName = [p.name, p.surname].filter(Boolean).join(' ') || p.userName || '';

  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={displayName || p.userName} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-foreground">
                {displayName || 'Your profile'}
              </h2>
              {p.isExternal && <Badge variant="outline">External</Badge>}
            </div>
            <p className="truncate text-sm text-muted-foreground">{p.email}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="First name" htmlFor="name" error={errors.name?.message}>
              <Input id="name" {...register('name')} placeholder="Ada" />
            </Field>
            <Field label="Surname" htmlFor="surname" error={errors.surname?.message}>
              <Input id="surname" {...register('surname')} placeholder="Lovelace" />
            </Field>
          </div>

          <Field
            label="Username"
            htmlFor="userName"
            required
            error={errors.userName?.message}
          >
            <Input
              id="userName"
              {...register('userName', { required: 'Username is required' })}
              leftIcon={<UserRound className="h-4 w-4" />}
              disabled={p.isExternal}
            />
          </Field>

          <Field label="Email" htmlFor="email" required error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
              })}
              disabled={p.isExternal}
            />
          </Field>

          <Field
            label="Phone number"
            htmlFor="phoneNumber"
            error={errors.phoneNumber?.message}
          >
            <Input id="phoneNumber" {...register('phoneNumber')} placeholder="+260 …" />
          </Field>

          {p.isExternal && (
            <p className="text-xs text-muted-foreground">
              Username and email are managed by your external identity provider and
              cannot be changed here.
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={!isDirty || update.isPending}
              onClick={() =>
                reset({
                  name: p.name ?? '',
                  surname: p.surname ?? '',
                  userName: p.userName ?? '',
                  email: p.email ?? '',
                  phoneNumber: p.phoneNumber ?? '',
                })
              }
            >
              Reset
            </Button>
            <Button type="submit" isLoading={update.isPending} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
