import Link from 'next/link';
import { FolderKanban, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import type { Case } from '@/lib/types';
import { formatDate } from '@/lib/utils/date';

export function RecentCasesCard({ cases }: { cases: Case[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-semibold text-foreground">Recent cases</CardTitle>
        <Link href="/cases" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {cases.length === 0 ? (
          <EmptyState icon={FolderKanban} title="No cases yet" className="py-8" />
        ) : (
          <div className="divide-y divide-border">
            {cases.map((c) => (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className="flex items-center justify-between gap-3 py-3 transition-colors hover:opacity-80"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{c.caseTitle}</p>
                  <p className="text-xs text-muted-foreground">{c.clientName} · {formatDate(c.createdAt)}</p>
                </div>
                <StatusBadge status={c.status} />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
