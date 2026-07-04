'use client';

import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useToasts } from './use-toast';
import { cn } from '@/lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToasts();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'animate-slide-in-right flex items-start gap-3 rounded-lg border border-border bg-card p-4 shadow-panel'
          )}
        >
          <div className="mt-0.5">
            {t.variant === 'success' && <CheckCircle2 className="h-5 w-5 text-success" />}
            {t.variant === 'destructive' && <XCircle className="h-5 w-5 text-destructive" />}
            {(!t.variant || t.variant === 'default') && <Info className="h-5 w-5 text-primary" />}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">{t.title}</p>
            {t.description && <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>}
          </div>
          <button
            onClick={() => dismiss(t.id)}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
