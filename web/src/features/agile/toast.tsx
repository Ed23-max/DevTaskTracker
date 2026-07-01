import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Minimal self-contained toast system for the Agile feature area. Uses a
 * module-level pub/sub so any component can raise a toast, and a <Toaster/>
 * that each page mounts (only one Agile page renders at a time). This avoids
 * touching the shared providers, which we are not permitted to edit.
 */

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
}

type Listener = (toasts: ToastMessage[]) => void;

let toasts: ToastMessage[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

function emit() {
  const snapshot = [...toasts];
  listeners.forEach((l) => l(snapshot));
}

function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function toast(
  tone: ToastTone,
  title: string,
  description?: string,
): void {
  const id = nextId++;
  toasts = [...toasts, { id, tone, title, description }];
  emit();
  window.setTimeout(() => dismiss(id), 5000);
}

export const toastSuccess = (title: string, description?: string) =>
  toast('success', title, description);
export const toastError = (title: string, description?: string) =>
  toast('error', title, description);
export const toastInfo = (title: string, description?: string) =>
  toast('info', title, description);

const toneStyles: Record<ToastTone, { ring: string; icon: typeof Info }> = {
  success: { ring: 'text-success', icon: CheckCircle2 },
  error: { ring: 'text-danger', icon: AlertCircle },
  info: { ring: 'text-primary', icon: Info },
};

export function Toaster() {
  const [items, setItems] = useState<ToastMessage[]>(toasts);

  useEffect(() => {
    listeners.add(setItems);
    setItems([...toasts]);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;

  return createPortal(
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-full max-w-sm flex-col gap-2">
      {items.map((t) => {
        const { ring, icon: Icon } = toneStyles[t.tone];
        return (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex animate-scale-in items-start gap-3 rounded-lg border border-border bg-surface p-4 shadow-lg"
          >
            <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', ring)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {t.description}
                </p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
