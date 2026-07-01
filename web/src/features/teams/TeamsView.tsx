import { useState } from 'react';
import { Building2, FolderKanban, Mail, UserCircle, Users } from 'lucide-react';
import { Tabs, type TabDef } from './Tabs';
import { TeamsTab } from './TeamsTab';
import { DepartmentsTab } from './DepartmentsTab';
import { MemberProfilesTab } from './MemberProfilesTab';
import { MembershipsTab } from './MembershipsTab';
import { InvitationsTab } from './InvitationsTab';

const tabs: TabDef[] = [
  { id: 'teams', label: 'Teams', icon: <Users className="h-4 w-4" /> },
  {
    id: 'departments',
    label: 'Departments',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    id: 'profiles',
    label: 'Member profiles',
    icon: <UserCircle className="h-4 w-4" />,
  },
  {
    id: 'memberships',
    label: 'Memberships',
    icon: <FolderKanban className="h-4 w-4" />,
  },
  { id: 'invitations', label: 'Invitations', icon: <Mail className="h-4 w-4" /> },
];

export function TeamsView() {
  const [active, setActive] = useState('teams');

  return (
    <div className="space-y-6">
      <Tabs tabs={tabs} active={active} onChange={setActive} />
      {active === 'teams' && <TeamsTab />}
      {active === 'departments' && <DepartmentsTab />}
      {active === 'profiles' && <MemberProfilesTab />}
      {active === 'memberships' && <MembershipsTab />}
      {active === 'invitations' && <InvitationsTab />}
    </div>
  );
}
