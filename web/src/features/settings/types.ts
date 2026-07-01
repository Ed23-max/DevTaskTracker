/** Shapes consumed by the Settings/Profile surfaces, verified against web/swagger.json. */

/** Volo.Abp.Account.ProfileDto */
export interface ProfileDto {
  userName: string | null;
  email: string | null;
  name: string | null;
  surname: string | null;
  phoneNumber: string | null;
  isExternal: boolean;
  hasPassword: boolean;
  concurrencyStamp: string | null;
}

/** Volo.Abp.Account.UpdateProfileDto */
export interface UpdateProfileDto {
  userName?: string | null;
  email?: string | null;
  name?: string | null;
  surname?: string | null;
  phoneNumber?: string | null;
  concurrencyStamp?: string | null;
}

/** Volo.Abp.Account.ChangePasswordInput */
export interface ChangePasswordInput {
  currentPassword?: string | null;
  newPassword: string;
}

/**
 * Local notification preference object. No ABP settings endpoint for per-user
 * notification channels exists in swagger.json, so these are persisted client-side
 * (localStorage) and drive real, non-decorative toggle state.
 */
export interface NotificationPreferences {
  emailMentions: boolean;
  emailAssignments: boolean;
  emailStatusChanges: boolean;
  emailDueDateReminders: boolean;
  inAppComments: boolean;
  inAppSprintEvents: boolean;
}
