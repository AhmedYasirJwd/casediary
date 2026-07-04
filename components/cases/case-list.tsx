'use client';

import Link from 'next/link';
import { Search, FolderKanban, FilePlus2, Paperclip } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { useCaseList } from '@/lib/hooks/useCaseList';
import { formatDate } from '@/lib/utils/date';
import type { CaseSortOption } from '@/lib/repositories/caseRepository';

const SORT_OPTIONS: Array<{ value: CaseSortOption; label: string }> = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'nextHearing', label: 'Next hearing' },
  { value: 'status', label: 'Status' },
];

export function CaseList() {
  const { cases, isLoading, search, setSearch, sort, setSort } = useCaseList();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by case number, client, title, court…"
            className="pl-9"
          />
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as CaseSortOption)}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      )}

      {!isLoading && cases && cases.length === 0 && search && (
        <EmptyState icon={Search} title="No cases match your search" description="Try a different case number, client name, title, or court." />
      )}

      {!isLoading && cases && cases.length === 0 && !search && (
        <EmptyState
          icon={FolderKanban}
          title="No cases yet"
          description="Create your first case to start building your digital diary."
          action={
            <Button asChild>
              <Link href="/cases/new">
                <FilePlus2 className="h-4 w-4" />
                New case
              </Link>
            </Button>
          }
        />
      )}

      {!isLoading && cases && cases.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Case</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Court</th>
                  <th className="px-4 py-3">Next hearing</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Docs</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cases.map((c) => (
                  <tr key={c.id} className="cursor-pointer transition-colors hover:bg-secondary/50">
                    <td className="px-4 py-3">
                      <Link href={`/cases/${c.id}`} className="block">
                        <p className="font-medium text-foreground">{c.caseTitle}</p>
                        <p className="text-xs text-muted-foreground">{c.caseNumber}</p>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/cases/${c.id}`} className="block text-foreground">
                        {c.clientName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <Link href={`/cases/${c.id}`} className="block">
                        {c.court || '—'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <Link href={`/cases/${c.id}`} className="block">
                        {formatDate(c.nextHearingDate)}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/cases/${c.id}`} className="block">
                        <StatusBadge status={c.status} />
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <Link href={`/cases/${c.id}`} className="flex items-center gap-1">
                        <Paperclip className="h-3.5 w-3.5" />
                        {c.documentCount}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <Link href={`/cases/${c.id}`} className="block">
                        {formatDate(c.createdAt)}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {cases.map((c) => (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="block rounded-xl border border-border bg-card p-4 shadow-soft transition-colors hover:bg-secondary/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{c.caseTitle}</p>
                    <p className="text-xs text-muted-foreground">{c.caseNumber}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <p>Client: <span className="text-foreground">{c.clientName}</span></p>
                  <p>Court: <span className="text-foreground">{c.court || '—'}</span></p>
                  <p>Hearing: <span className="text-foreground">{formatDate(c.nextHearingDate)}</span></p>
                  <p className="flex items-center gap-1">
                    <Paperclip className="h-3 w-3" /> {c.documentCount} doc{c.documentCount === 1 ? '' : 's'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
