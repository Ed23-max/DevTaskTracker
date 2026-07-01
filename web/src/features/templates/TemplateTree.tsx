import { useMemo } from 'react';
import { Boxes, FileStack } from 'lucide-react';
import { Badge } from '@/components/ui';
import { WORK_ITEM_TYPE_LABELS, type ProcessTemplateItemDto } from './types';

interface TreeNode extends ProcessTemplateItemDto {
  children: TreeNode[];
}

function buildTree(items: ProcessTemplateItemDto[]): TreeNode[] {
  const byId = new Map<string, TreeNode>();
  items.forEach((i) => byId.set(i.id, { ...i, children: [] }));
  const roots: TreeNode[] = [];
  byId.forEach((node) => {
    if (node.parentItemId && byId.has(node.parentItemId)) {
      byId.get(node.parentItemId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  const sortRec = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => a.order - b.order);
    nodes.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

function estimateLabel(minutes: number | null): string | null {
  if (minutes == null) return null;
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  return `${minutes}m`;
}

function Node({ node, depth }: { node: TreeNode; depth: number }) {
  const isModule = depth === 0;
  const est = estimateLabel(node.estimateMinutes);
  return (
    <li>
      <div
        className="flex items-center gap-2 py-1 text-sm"
        style={{ paddingLeft: `${depth * 1.15}rem` }}
      >
        {isModule ? (
          <Boxes className="h-4 w-4 shrink-0 text-primary" />
        ) : (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
        )}
        <span className={isModule ? 'font-medium text-foreground' : 'text-foreground'}>
          {node.title}
        </span>
        {isModule ? (
          <Badge variant="outline">Module</Badge>
        ) : (
          <Badge>{WORK_ITEM_TYPE_LABELS[node.type] ?? 'Item'}</Badge>
        )}
        {node.storyPoints != null && (
          <span className="text-xs text-muted-foreground">{node.storyPoints} pts</span>
        )}
        {est && <span className="text-xs text-muted-foreground">{est}</span>}
      </div>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((c) => (
            <Node key={c.id} node={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

/** Renders a template's captured module → task → subtask breakdown as a nested tree. */
export function TemplateTree({ items }: { items: ProcessTemplateItemDto[] }) {
  const tree = useMemo(() => buildTree(items), [items]);
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
        <FileStack className="h-6 w-6" />
        This template has no captured structure.
      </div>
    );
  }
  return (
    <ul className="space-y-0.5">
      {tree.map((n) => (
        <Node key={n.id} node={n} depth={0} />
      ))}
    </ul>
  );
}
