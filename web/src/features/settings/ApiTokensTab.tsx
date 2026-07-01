import { KeyRound } from 'lucide-react';
import { Card, CardContent, EmptyState } from '@/components/ui';

/**
 * Honest "not available" panel. The API surface (web/swagger.json) exposes no
 * personal-access-token endpoint (no token create/list/revoke route under
 * /api/account or elsewhere), so there is nothing real to wire here. Rather than
 * fake a token workflow, we state the situation plainly.
 */
export function ApiTokensTab() {
  return (
    <Card>
      <CardContent className="p-0">
        <EmptyState
          icon={KeyRound}
          title="Personal access tokens are not available"
          description="This deployment does not expose a personal-access-token API. Programmatic access uses the standard OAuth login flow (bearer tokens issued at sign-in). If token management is added to the backend, it will appear here."
          className="border-0"
        />
      </CardContent>
    </Card>
  );
}
