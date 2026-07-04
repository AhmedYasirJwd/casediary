'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FileText, StickyNote, Paperclip } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useGlobalSearch } from '@/lib/hooks/useGlobalSearch';
import { EmptyState } from '@/components/shared/empty-state';

export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const results = useGlobalSearch(query);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  function go(caseId: string) {
    router.push(`/cases/${caseId}`);
    onOpenChange(false);
  }

  const hasQuery = query.trim().length > 0;
  const hasResults = results && (results.cases.length || results.notes.length || results.documents.length);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[20%] max-w-xl translate-y-0 p-0">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Search cases, clients, courts, notes, documents…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8 border-none px-0 shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="max-h-96 overflow-y-auto scrollbar-thin p-2">
          {!hasQuery && (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              Start typing to search across your entire case diary.
            </p>
          )}

          {hasQuery && !hasResults && (
            <EmptyState icon={Search} title="No matches found" description="Try a different search term." className="border-none py-8" />
          )}

          {results && results.cases.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Cases</p>
              {results.cases.map((c) => (
                <button
                  key={c.id}
                  onClick={() => go(c.id)}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                >
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="flex-1 truncate">{c.caseTitle}</span>
                  <span className="text-xs text-muted-foreground">{c.caseNumber}</span>
                </button>
              ))}
            </div>
          )}

          {results && results.notes.length > 0 && (
            <div className="mb-2">
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Notes</p>
              {results.notes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => go(n.caseId)}
                  className="flex w-full items-start gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                >
                  <StickyNote className="mt-0.5 h-4 w-4 text-warning" />
                  <span className="flex-1">
                    <span className="line-clamp-1 block">{n.text}</span>
                    {n.caseTitle && <span className="text-xs text-muted-foreground">{n.caseTitle}</span>}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results && results.documents.length > 0 && (
            <div>
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Documents</p>
              {results.documents.map((d) => (
                <button
                  key={d.id}
                  onClick={() => go(d.caseId)}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                >
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                  <span className="flex-1 truncate">{d.filename}</span>
                  {d.caseTitle && <span className="text-xs text-muted-foreground">{d.caseTitle}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
