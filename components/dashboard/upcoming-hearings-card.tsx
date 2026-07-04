import Link from 'next/link';
import { CalendarClock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import type { Case } from '@/lib/types';
import { formatDate } from '@/lib/utils/date';

export function UpcomingHearingsCard({ cases }: { cases: Case[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-foreground">Upcoming hearings</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {cases.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No hearings scheduled" className="py-8" />
        ) : (
          <div className="divide-y divide-border">
            {cases.map((c) => (
              <Link key={c.id} href={`/cases/${c.id}`} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{c.caseTitle}</p>
                  <p className="text-xs text-muted-foreground">{c.court || 'Court not set'}</p>
                </div>
                <span className="whitespace-nowrap text-xs font-medium text-primary">
                  {formatDate(c.nextHearingDate)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
