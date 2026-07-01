import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  AppearanceTab,
  ApiTokensTab,
  NotificationsTab,
  ProfileTab,
  SecurityTab,
  TabBar,
} from '@/features/settings';

const TABS = [
  { key: 'profile', label: 'Profile' },
  { key: 'security', label: 'Security' },
  { key: 'appearance', label: 'Appearance' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'tokens', label: 'API Tokens' },
];

export function SettingsPage() {
  const [tab, setTab] = useState('profile');

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your account, security, appearance, and notifications."
      />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'profile' && <ProfileTab />}
      {tab === 'security' && <SecurityTab />}
      {tab === 'appearance' && <AppearanceTab />}
      {tab === 'notifications' && <NotificationsTab />}
      {tab === 'tokens' && <ApiTokensTab />}
    </div>
  );
}
