/** Types for the Teams / Organization feature area. */

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface TeamMemberDto {
  id: string;
  teamId: string;
  userId: string;
  roleInTeam: string | null;
}

export interface TeamDto {
  id: string;
  title: string | null;
  description: string | null;
  departmentId: string | null;
  ownerId: string | null;
  members: TeamMemberDto[] | null;
}

export interface CreateUpdateTeamDto {
  title: string;
  description?: string | null;
  departmentId?: string | null;
}

export interface AddTeamMemberDto {
  userId: string;
  roleInTeam: string;
}

export interface DepartmentDto {
  id: string;
  title: string | null;
  description: string | null;
  parentDepartmentId: string | null;
  ownerId: string | null;
}

export interface CreateUpdateDepartmentDto {
  title: string;
  description?: string | null;
  parentDepartmentId?: string | null;
}

export interface MemberSkillDto {
  id: string;
  memberProfileId: string;
  name: string | null;
  level: number;
}

export interface MemberProfileDto {
  id: string;
  userId: string;
  headline: string | null;
  timeZone: string | null;
  weeklyCapacityHours: number;
  /** AvailabilityStatus: Available=0, Busy=1, OnLeave=2, Unavailable=3. */
  availability: number;
  skills: MemberSkillDto[] | null;
}

export interface CreateUpdateMemberProfileDto {
  userId: string;
  headline?: string | null;
  timeZone?: string | null;
  weeklyCapacityHours: number;
  availability: number;
}

export interface AddMemberSkillDto {
  name: string;
  level: number;
}

export interface MemberWorkloadDto {
  userId: string;
  weeklyCapacityHours: number;
  /** AvailabilityStatus: Available=0, Busy=1, OnLeave=2, Unavailable=3. */
  availability: number;
  assignedProjectCount: number;
}

export interface InvitationDto {
  id: string;
  email: string | null;
  projectId: string | null;
  teamId: string | null;
  token: string | null;
  /** InvitationStatus: Pending=0, Accepted=1, Declined=2, Expired=3, Revoked=4. */
  status: number;
  expiresAt: string;
  invitedUserId: string | null;
}

export interface CreateInvitationDto {
  email: string;
  projectId?: string | null;
  teamId?: string | null;
  invitedUserId?: string | null;
  validForDays?: number | null;
}

export interface ProjectMembershipDto {
  id: string;
  projectId: string;
  userId: string;
  projectRole: string | null;
}

export interface CreateUpdateProjectMembershipDto {
  projectId: string;
  userId: string;
  projectRole: string;
}

export interface ProjectLiteDto {
  id: string;
  title: string | null;
  key: string | null;
}

// --- Enum metadata ----------------------------------------------------------

export const AVAILABILITY_META: Record<
  number,
  { label: string; variant: 'success' | 'warning' | 'danger' | 'default' }
> = {
  0: { label: 'Available', variant: 'success' },
  1: { label: 'Busy', variant: 'warning' },
  2: { label: 'On leave', variant: 'default' },
  3: { label: 'Unavailable', variant: 'danger' },
};

export const INVITATION_STATUS_META: Record<
  number,
  { label: string; variant: 'primary' | 'success' | 'danger' | 'warning' | 'default' }
> = {
  0: { label: 'Pending', variant: 'primary' },
  1: { label: 'Accepted', variant: 'success' },
  2: { label: 'Declined', variant: 'danger' },
  3: { label: 'Expired', variant: 'warning' },
  4: { label: 'Revoked', variant: 'default' },
};
