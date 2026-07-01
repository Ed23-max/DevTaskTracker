import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui';
import { ProfileTab } from '@/features/settings';

/** Focused view of the account profile; deeper controls live under /settings. */
export function ProfilePage() {
  return (
    <div>
      <PageHeader
        title="Profile"
        description="Your personal details, visible across DevTracker."
        actions={
          <Link to="/settings">
            <Button variant="outline">
              <Settings className="h-4 w-4" /> Account settings
            </Button>
          </Link>
        }
      />
      <div className="max-w-2xl">
        <ProfileTab />
      </div>
    </div>
  );
}
