import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronsUpDown, Search, X } from 'lucide-react';
import { useApi } from '@/lib/useApi';
import { cn } from '@/lib/utils';

/**
 * Shared searchable pickers so users/work-items/entities are selected from a
 * directory instead of pasting raw GUIDs (audit L3). Import from '@/features/common'.
 */

interface Option {
  value: string;
  label: string;
  hint?: string;
}

interface ComboboxProps {
  value?: string | null;
  onChange: (value: string | null) => void;
  options: Option[];
  placeholder?: string;
  loading?: boolean;
  onSearch?: (q: string) => void;
  disabled?: boolean;
  allowClear?: boolean;
  className?: string;
}

/** Low-level combobox: filterable, keyboard-navigable, headless-ish. */
export function Combobox({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  loading,
  onSearch,
  disabled,
  allowClear = true,
  className,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    if (onSearch) onSearch(query);
  }, [query, onSearch]);

  const selected = options.find((o) => o.value === value);
  const filtered = onSearch
    ? options
    : options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2 text-left text-sm text-foreground transition-colors hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
      >
        <span className={cn('truncate', !selected && 'text-muted-foreground')}>
          {selected ? selected.label : placeholder}
        </span>
        <span className="flex items-center gap-1">
          {allowClear && selected && !disabled && (
            <X
              className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
            />
          )}
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-md border border-border bg-surface shadow-lg">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="max-h-60 overflow-y-auto scrollbar-thin py-1">
            {loading && <div className="px-3 py-2 text-sm text-muted-foreground">Searching…</div>}
            {!loading && filtered.length === 0 && (
              <div className="px-3 py-2 text-sm text-muted-foreground">No matches</div>
            )}
            {filtered.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                  setQuery('');
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
              >
                <span className="min-w-0 flex-1 truncate">
                  {o.label}
                  {o.hint && <span className="ml-2 text-xs text-muted-foreground">{o.hint}</span>}
                </span>
                {o.value === value && <Check className="h-4 w-4 shrink-0 text-primary" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface UserLite {
  id: string;
  userName?: string;
  name?: string;
  surname?: string;
  email?: string;
}

/** Searchable user picker backed by the identity user-lookup directory. */
export function UserPicker({
  value,
  onChange,
  placeholder = 'Select a user…',
  disabled,
  allowClear = true,
}: {
  value?: string | null;
  onChange: (id: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
}) {
  const api = useApi();
  const [q, setQ] = useState('');
  const { data, isFetching } = useQuery({
    queryKey: ['users', 'lookup', q],
    queryFn: () =>
      api.get<{ items: UserLite[] }>('/identity/users/lookup/search', {
        params: { Filter: q || undefined, MaxResultCount: 50, Sorting: 'userName' },
      }),
    staleTime: 60_000,
  });
  const options: Option[] = useMemo(
    () =>
      (data?.items ?? []).map((u) => ({
        value: u.id,
        label: [u.name, u.surname].filter(Boolean).join(' ') || u.userName || u.email || u.id,
        hint: u.email || u.userName,
      })),
    [data],
  );
  return (
    <Combobox
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      loading={isFetching}
      onSearch={setQ}
      disabled={disabled}
      allowClear={allowClear}
    />
  );
}

interface WorkItemLite {
  id: string;
  title: string;
  externalCode?: string;
}

/** Searchable work-item picker, optionally scoped to a project. */
export function WorkItemPicker({
  value,
  onChange,
  projectId,
  excludeId,
  placeholder = 'Select a work item…',
  disabled,
}: {
  value?: string | null;
  onChange: (id: string | null) => void;
  projectId?: string;
  excludeId?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const api = useApi();
  const [q, setQ] = useState('');
  const { data, isFetching } = useQuery({
    queryKey: ['work-items', 'picker', projectId, q],
    queryFn: () =>
      api.get<{ items: WorkItemLite[] }>('/app/work-item', {
        params: {
          ProjectId: projectId || undefined,
          Filter: q || undefined,
          MaxResultCount: 50,
          Sorting: 'title',
        },
      }),
    staleTime: 30_000,
  });
  const options: Option[] = useMemo(
    () =>
      (data?.items ?? [])
        .filter((w) => w.id !== excludeId)
        .map((w) => ({
          value: w.id,
          label: w.title,
          hint: w.externalCode,
        })),
    [data, excludeId],
  );
  return (
    <Combobox
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      loading={isFetching}
      onSearch={setQ}
      disabled={disabled}
    />
  );
}
