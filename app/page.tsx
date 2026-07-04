'use client';

import { FolderKanban, FolderOpen, CheckCircle2, CalendarClock } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { StatCard } from '@/components/dashboard/stat-card';
import { RecentCasesCard } from '@/components/dashboard/recent-cases-card';
import { UpcomingHearingsCard } from '@/components/dashboard/upcoming-hearings-card';
import { RecentDocumentsCard } from '@/components/dashboard/recent-documents-card';
import { ActivityFeed } from '@/components/shared/activity-feed';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardStats } from '@/lib/hooks/useDashboardStats';

export default function DashboardPage() {
  const { data, isLoading } = useDashboardStats();

  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Welcome back</h2>
          <p className="text-sm text-muted-foreground">Here's what's happening across your cases.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total cases" value={data!.stats.total} icon={FolderKanban} accent="primary" />
            <StatCard label="Open cases" value={data!.stats.open} icon={FolderOpen} accent="warning" />
            <StatCard label="Closed cases" value={data!.stats.closed} icon={CheckCircle2} accent="success" />
            <StatCard label="Upcoming hearings" value={data!.stats.upcomingHearings} icon={CalendarClock} />
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          {isLoading ? (
            <>
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </>
          ) : (
            <>
              <RecentCasesCard cases={data!.recentCases} />
              <UpcomingHearingsCard cases={data!.upcomingHearingsList} />
            </>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {isLoading ? (
            <>
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </>
          ) : (
            <>
              <RecentDocumentsCard documents={data!.recentDocuments} />
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold text-foreground">Recent activity</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ActivityFeed activities={data!.activities} />
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
