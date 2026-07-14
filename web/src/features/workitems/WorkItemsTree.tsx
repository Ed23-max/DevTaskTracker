import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  ListTree,
  Workflow,
} from 'lucide-react';
import { Avatar, Badge, Button, EmptyState, Spinner } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useModules, useProcesses } from '@/features/hierarchy/hooks';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import type { ModuleDto, ProcessDto } from '@/features/hierarchy/types';
import { useWorkItems } from './hooks';
import {
  STATUS_LABELS,
  STATUS_VARIANTS,
  TYPE_LABELS,
  TYPE_VARIANTS,
} from './constants';
import type { WorkItemDto } from './types';

const NO_PROCESS = '__no_process__';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Nested Process -> Module -> Work Item tree for a project. Each process is a
 * collapsible group; expanding it reveals its modules; expanding a module reveals
 * its work items. Modules whose process is missing are grouped under "No process",
 * and work items whose module is missing under "Unassigned module" — so nothing is
 * hidden. Clicking a work item opens its drawer via {@link onRowClick}.
 */
export function WorkItemsTree({
  projectId,
  onRowClick,
}: {
  projectId: string;
  onRowClick: (id: string) => void;
}) {
  const processesQ = useProcesses(projectId);
  const modulesQ = useModules(projectId);
  const workItemsQ = useWorkItems({ projectId }, true);
  const userMap = useUserMap();

  const processes = useMemo(() => processesQ.data?.items ?? [], [processesQ.data]);
  const modules = useMemo(() => modulesQ.data?.items ?? [], [modulesQ.data]);
  const workItems = useMemo(() => workItemsQ.data?.items ?? [], [workItemsQ.data]);

  const {
    processesSorted,
    modulesByProcess,
    wiByModule,
    orphanModules,
    orphanWorkItems,
  } = useMemo(() => {
    const processIds = new Set(processes.map((p) => p.id));
    const moduleIds = new Set(modules.map((m) => m.id));

    const modulesByProcess = new Map<string, ModuleDto[]>();
    const orphanModules: ModuleDto[] = [];
    for (const m of [...modules].sort((a, b) => a.order - b.order)) {
      if (processIds.has(m.processId)) {
        const arr = modulesByProcess.get(m.processId) ?? [];
        arr.push(m);
        modulesByProcess.set(m.processId, arr);
      } else {
        orphanModules.push(m);
      }
    }

    const wiByModule = new Map<string, WorkItemDto[]>();
    const orphanWorkItems: WorkItemDto[] = [];
    for (const wi of workItems) {
      if (wi.moduleId && moduleIds.has(wi.moduleId)) {
        const arr = wiByModule.get(wi.moduleId) ?? [];
        arr.push(wi);
        wiByModule.set(wi.moduleId, arr);
      } else {
        orphanWorkItems.push(wi);
      }
    }

    return {
      processesSorted: [...processes].sort((a, b) => a.order - b.order),
      modulesByProcess,
      wiByModule,
      orphanModules,
      orphanWorkItems,
    };
  }, [processes, modules, workItems]);

  const [openProc, setOpenProc] = useState<Set<string>>(new Set());
  const [openMod, setOpenMod] = useState<Set<string>>(new Set());
  const inited = useRef(false);

  // First time the data lands, expand every process (and the "No process" group)
  // so the module layer is visible immediately; modules stay collapsed until clicked.
  useEffect(() => {
    if (inited.current) return;
    if (processesQ.isLoading || modulesQ.isLoading || workItemsQ.isLoading) return;
    inited.current = true;
    setOpenProc(new Set([...processesSorted.map((p) => p.id), NO_PROCESS]));
  }, [processesQ.isLoading, modulesQ.isLoading, workItemsQ.isLoading, processesSorted]);

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  };

  const allProcIds = [...processesSorted.map((p) => p.id), NO_PROCESS];
  const allModIds = modules.map((m) => m.id);
  const expandAll = () => {
    setOpenProc(new Set(allProcIds));
    setOpenMod(new Set(allModIds));
  };
  const collapseAll = () => {
    setOpenProc(new Set());
    setOpenMod(new Set());
  };

  const isLoading =
    processesQ.isLoading || modulesQ.isLoading || workItemsQ.isLoading;

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  const nothing =
    processesSorted.length === 0 &&
    orphanModules.length === 0 &&
    orphanWorkItems.length === 0;

  if (nothing) {
    return (
      <EmptyState
        icon={ListTree}
        title="Nothing to show yet"
        description="Add a process, then modules and work items, to see the structure here."
      />
    );
  }

  // --- row renderers ---------------------------------------------------------
  function WorkItemRow({ wi }: { wi: WorkItemDto }) {
    const assignee = wi.assigneeId ? userMap.get(wi.assigneeId) : undefined;
    return (
      <button
        type="button"
        onClick={() => onRowClick(wi.id)}
        className="flex w-full items-center gap-3 border-t border-border/60 px-3 py-2 pl-[3.75rem] text-left transition-colors hover:bg-surface-hover"
      >
        <Badge variant={TYPE_VARIANTS[wi.type]}>{TYPE_LABELS[wi.type]}</Badge>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
          {wi.title}
        </span>
        <Badge variant={STATUS_VARIANTS[wi.status]}>{STATUS_LABELS[wi.status]}</Badge>
        {assignee ? (
          <span className="hidden items-center gap-1.5 sm:flex">
            <Avatar size="sm" name={userDisplayName(assignee)} />
            <span className="text-xs text-muted-foreground">
              {userDisplayName(assignee)}
            </span>
          </span>
        ) : (
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Unassigned
          </span>
        )}
      </button>
    );
  }

  function ModuleNode({ m }: { m: ModuleDto }) {
    const open = openMod.has(m.id);
    const items = wiByModule.get(m.id) ?? [];
    return (
      <div className="border-t border-border">
        <button
          type="button"
          onClick={() => setOpenMod((s) => toggle(s, m.id))}
          className="flex w-full items-center gap-2 px-3 py-2 pl-8 text-left transition-colors hover:bg-surface-hover"
        >
          <ChevronRight
            className={cn(
              'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
              open && 'rotate-90',
            )}
          />
          <Boxes className="h-4 w-4 shrink-0 text-primary/80" />
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">
            {m.title}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {plural(items.length, 'item')}
          </span>
        </button>
        {open &&
          (items.length === 0 ? (
            <p className="border-t border-border/60 px-3 py-2 pl-[3.75rem] text-sm text-muted-foreground">
              No work items in this module.
            </p>
          ) : (
            items.map((wi) => <WorkItemRow key={wi.id} wi={wi} />)
          ))}
      </div>
    );
  }

  function ProcessNode({
    id,
    title,
    mods,
  }: {
    id: string;
    title: string;
    mods: ModuleDto[];
  }) {
    const open = openProc.has(id);
    const totalItems = mods.reduce(
      (n, m) => n + (wiByModule.get(m.id)?.length ?? 0),
      0,
    );
    return (
      <div className="border-b border-border last:border-b-0">
        <button
          type="button"
          onClick={() => setOpenProc((s) => toggle(s, id))}
          className="flex w-full items-center gap-2 bg-muted/30 px-3 py-2.5 text-left transition-colors hover:bg-surface-hover"
        >
          <ChevronRight
            className={cn(
              'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
              open && 'rotate-90',
            )}
          />
          <Workflow className="h-4 w-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
            {title}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {plural(mods.length, 'module')} · {plural(totalItems, 'item')}
          </span>
        </button>
        {open &&
          (mods.length === 0 ? (
            <p className="border-t border-border px-3 py-2 pl-8 text-sm text-muted-foreground">
              No modules under this process.
            </p>
          ) : (
            mods.map((m) => <ModuleNode key={m.id} m={m} />)
          ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={expandAll}>
          <ChevronsUpDown className="h-4 w-4" /> Expand all
        </Button>
        <Button variant="ghost" size="sm" onClick={collapseAll}>
          <ChevronsDownUp className="h-4 w-4" /> Collapse all
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        {processesSorted.map((p: ProcessDto) => (
          <ProcessNode
            key={p.id}
            id={p.id}
            title={p.title ?? 'Untitled process'}
            mods={modulesByProcess.get(p.id) ?? []}
          />
        ))}

        {orphanModules.length > 0 && (
          <ProcessNode id={NO_PROCESS} title="No process" mods={orphanModules} />
        )}

        {orphanWorkItems.length > 0 && (
          <div className="border-b border-border last:border-b-0">
            <div className="flex items-center gap-2 bg-muted/30 px-3 py-2.5">
              <Boxes className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 font-semibold text-foreground">
                Unassigned module
              </span>
              <span className="text-xs text-muted-foreground">
                {plural(orphanWorkItems.length, 'item')}
              </span>
            </div>
            {orphanWorkItems.map((wi) => (
              <WorkItemRow key={wi.id} wi={wi} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
