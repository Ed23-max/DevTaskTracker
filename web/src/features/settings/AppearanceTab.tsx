import { useCallback, useEffect, useState } from 'react';
import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useTheme, type Theme } from '@/providers/theme-context';
import { cn } from '@/lib/utils';

type ThemeMode = 'light' | 'dark' | 'system';
const MODE_KEY = 'devtracker-theme-mode';

function prefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function loadMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  const raw = window.localStorage.getItem(MODE_KEY);
  return raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system';
}

/**
 * Three-way theme control (light/dark/system) wired to the shared ThemeProvider.
 * The provider itself stores a resolved light|dark value; we persist the *mode*
 * separately and, while "system" is active, keep applying the OS preference.
 */
export function AppearanceTab() {
  const { theme, setTheme } = useTheme();
  const [mode, setMode] = useState<ThemeMode>(loadMode);

  const apply = useCallback(
    (next: ThemeMode) => {
      setMode(next);
      window.localStorage.setItem(MODE_KEY, next);
      const resolved: Theme = next === 'system' ? (prefersDark() ? 'dark' : 'light') : next;
      setTheme(resolved);
    },
    [setTheme],
  );

  // While "system" is selected, follow OS changes live.
  useEffect(() => {
    if (mode !== 'system') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setTheme(mql.matches ? 'dark' : 'light');
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [mode, setTheme]);

  const options: { key: ThemeMode; label: string; description: string; icon: LucideIcon }[] = [
    { key: 'light', label: 'Light', description: 'Bright interface', icon: Sun },
    { key: 'dark', label: 'Dark', description: 'Dim, low-glare interface', icon: Moon },
    { key: 'system', label: 'System', description: 'Match your device setting', icon: Monitor },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {options.map((o) => {
            const selected = mode === o.key;
            const Icon = o.icon;
            return (
              <button
                key={o.key}
                type="button"
                onClick={() => apply(o.key)}
                aria-pressed={selected}
                className={cn(
                  'relative flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors',
                  selected
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/40'
                    : 'border-border hover:border-primary/40 hover:bg-surface-hover',
                )}
              >
                {selected && (
                  <Check className="absolute right-3 top-3 h-4 w-4 text-primary" />
                )}
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-muted text-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-foreground">{o.label}</span>
                <span className="text-xs text-muted-foreground">{o.description}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Currently applied:{' '}
          <span className="font-medium text-foreground">{theme === 'dark' ? 'Dark' : 'Light'}</span>
          {mode === 'system' && ' (following system)'}
        </p>
      </CardContent>
    </Card>
  );
}
