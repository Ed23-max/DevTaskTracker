import type { LucideIcon } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Card, CardContent, EmptyState } from '@/components/ui';

export interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

/** Titled empty-state page used for every not-yet-built feature module. */
export function ModulePlaceholderPage({
  title,
  description,
  icon,
}: ModulePlaceholderPageProps) {
  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <Badge variant="primary" className="gap-1">
            <Sparkles className="h-3 w-3" /> Coming soon
          </Badge>
        }
      />
      <Card>
        <CardContent className="p-0">
          <EmptyState
            icon={icon}
            title={`${title} module is on the way`}
            description="This area of DevTracker is under construction. The app shell, navigation, authentication, and design system are ready — feature functionality lands here next."
            className="border-0"
          />
        </CardContent>
      </Card>
    </div>
  );
}
