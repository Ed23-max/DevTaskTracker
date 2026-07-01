import { forwardRef } from 'react';
import { GripVertical } from 'lucide-react';
import { Avatar, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useMemberLookup } from '@/features/engagement/useMemberLookup';
import {
  PRIORITY_BADGE_VARIANT,
  TYPE_BADGE_VARIANT,
  priorityLabel,
  typeLabel,
} from '../constants';
import { CompletionIndicators } from '@/features/workitems/CompletionIndicators';
import type { WorkItemDto } from '../types';

interface WorkItemCardProps {
  item: WorkItemDto;
  dragging?: boolean;
  withHandle?: boolean;
  className?: string;
  /** dnd-kit draggable attributes + listeners (spread onto the grip). */
  handleProps?: Record<string, unknown>;
  /** Opens the work item (e.g. deep-links to the drawer). Card becomes clickable. */
  onOpen?: () => void;
}

export const WorkItemCard = forwardRef<HTMLDivElement, WorkItemCardProps>(
  ({ item, dragging, withHandle, className, handleProps, onOpen }, ref) => {
    const { nameFor } = useMemberLookup();
    const assigneeName = item.assigneeId ? nameFor(item.assigneeId) : null;
    return (
      <div
        ref={ref}
        onClick={onOpen}
        onKeyDown={
          onOpen
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpen();
                }
              }
            : undefined
        }
        role={onOpen ? 'button' : undefined}
        tabIndex={onOpen ? 0 : undefined}
        className={cn(
          'group rounded-lg border border-border bg-surface p-3 shadow-sm transition-shadow',
          dragging ? 'opacity-40' : 'hover:shadow-md',
          onOpen &&
            'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
          className,
        )}
      >
        <div className="flex items-start gap-2">
          {withHandle && (
            <div
              className="mt-0.5 cursor-grab touch-none text-muted-foreground/50 transition-colors hover:text-muted-foreground active:cursor-grabbing"
              aria-label="Drag handle"
              // Keep dragging the grip from also triggering the card's open click.
              onClick={(e) => e.stopPropagation()}
              {...(handleProps as unknown as React.HTMLAttributes<HTMLDivElement>)}
            >
              <GripVertical className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="line-clamp-3 text-sm font-medium text-foreground">
              {item.title ?? 'Untitled'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge variant={TYPE_BADGE_VARIANT[item.type] ?? 'default'}>
                {typeLabel(item.type)}
              </Badge>
              <Badge variant={PRIORITY_BADGE_VARIANT[item.priority] ?? 'default'}>
                {priorityLabel(item.priority)}
              </Badge>
              {item.storyPoints != null && (
                <Badge variant="outline">{item.storyPoints} pts</Badge>
              )}
            </div>
            {/* Two-sided completion: Developed vs Verified & Validated (+ PO). */}
            <CompletionIndicators item={item} showClientVisible className="mt-2" />
          </div>
          {assigneeName ? (
            <span title={assigneeName} className="shrink-0">
              <Avatar size="sm" name={assigneeName} />
            </span>
          ) : (
            <span
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-border text-[10px] text-muted-foreground"
              title="Unassigned"
            >
              —
            </span>
          )}
        </div>
      </div>
    );
  },
);
WorkItemCard.displayName = 'WorkItemCard';
