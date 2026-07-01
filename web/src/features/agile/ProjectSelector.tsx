import { Check, ChevronDown, FolderKanban } from 'lucide-react';
import { Button, Dropdown, DropdownItem, DropdownLabel, Spinner } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { ProjectDto } from './types';

interface ProjectSelectorProps {
  projects: ProjectDto[] | undefined;
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading?: boolean;
}

export function ProjectSelector({
  projects,
  selectedId,
  onSelect,
  isLoading,
}: ProjectSelectorProps) {
  const selected = projects?.find((p) => p.id === selectedId);

  return (
    <Dropdown
      align="end"
      trigger={({ toggle, open }) => (
        <Button
          variant="outline"
          onClick={toggle}
          className="min-w-[12rem] justify-between"
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <span className="flex items-center gap-2 truncate">
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
            <span className="truncate">
              {isLoading
                ? 'Loading projects…'
                : (selected?.title ?? 'Select a project')}
            </span>
          </span>
          {isLoading ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>
      )}
    >
      {({ close }) => (
        <div className="max-h-80 overflow-y-auto">
          <DropdownLabel>Projects</DropdownLabel>
          {!projects || projects.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              No projects available.
            </p>
          ) : (
            projects.map((p) => (
              <DropdownItem
                key={p.id}
                onClick={() => {
                  onSelect(p.id);
                  close();
                }}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: p.color ?? 'var(--color-primary)' }}
                />
                <span className="flex-1 truncate">{p.title ?? 'Untitled'}</span>
                {p.key && (
                  <span className="text-xs text-muted-foreground">{p.key}</span>
                )}
                <Check
                  className={cn(
                    'h-4 w-4 text-primary',
                    p.id === selectedId ? 'opacity-100' : 'opacity-0',
                  )}
                />
              </DropdownItem>
            ))
          )}
        </div>
      )}
    </Dropdown>
  );
}
