import { RotateCcw } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { toastSuccess } from '@/features/common';
import { Toggle } from './controls';
import { useNotificationPreferences } from './hooks';
import type { NotificationPreferences } from './types';

interface Row {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}

const EMAIL_ROWS: Row[] = [
  { key: 'emailMentions', label: 'Mentions', description: 'When someone @-mentions you' },
  { key: 'emailAssignments', label: 'Assignments', description: 'When a work item is assigned to you' },
  { key: 'emailStatusChanges', label: 'Status changes', description: 'When items you watch change status' },
  { key: 'emailDueDateReminders', label: 'Due-date reminders', description: 'Before an item is due' },
];

const INAPP_ROWS: Row[] = [
  { key: 'inAppComments', label: 'Comments', description: 'Replies and comments on your items' },
  { key: 'inAppSprintEvents', label: 'Sprint events', description: 'Sprint start, completion, and planning' },
];

/** Per-user notification preferences, persisted client-side (see types.ts note). */
export function NotificationsTab() {
  const { prefs, set, reset } = useNotificationPreferences();

  function renderRows(rows: Row[]) {
    return (
      <div className="divide-y divide-border">
        {rows.map((r) => (
          <div key={r.key} className="flex items-center justify-between py-3">
            <div className="min-w-0 pr-4">
              <p className="text-sm font-medium text-foreground">{r.label}</p>
              <p className="text-xs text-muted-foreground">{r.description}</p>
            </div>
            <Toggle
              label={r.label}
              checked={prefs[r.key]}
              onChange={(next) => set(r.key, next)}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            reset();
            toastSuccess('Notification preferences reset');
          }}
        >
          <RotateCcw className="h-4 w-4" /> Reset to defaults
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email notifications</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">{renderRows(EMAIL_ROWS)}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>In-app notifications</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">{renderRows(INAPP_ROWS)}</CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Preferences are saved to this browser. The backend does not currently expose a
        per-user notification-settings endpoint, so these choices apply on this device.
      </p>
    </div>
  );
}
