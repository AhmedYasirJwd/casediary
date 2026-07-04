'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';

export function useDashboardStats() {
  const data = useLiveQuery(async () => {
    const [cases, documents, activities] = await Promise.all([
      db.cases.toArray(),
      db.documents.toArray(),
      db.activities.orderBy('createdAt').reverse().limit(8).toArray(),
    ]);

    const activeCases = cases.filter((c) => !c.isDeleted);
    const activeDocs = documents.filter((d) => !d.isDeleted);

    const now = new Date();
    const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const stats = {
      total: activeCases.length,
      open: activeCases.filter((c) => c.status === 'open' || c.status === 'pending').length,
      closed: activeCases.filter((c) => c.status === 'closed' || c.status === 'archived').length,
      upcomingHearings: activeCases.filter(
        (c) => c.nextHearingDate && new Date(c.nextHearingDate) >= now && new Date(c.nextHearingDate) <= in14Days
      ).length,
    };

    const recentCases = [...activeCases].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
    const recentDocuments = [...activeDocs].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 5);
    const upcomingHearingsList = activeCases
      .filter((c) => c.nextHearingDate && new Date(c.nextHearingDate) >= now)
      .sort((a, b) => a.nextHearingDate!.localeCompare(b.nextHearingDate!))
      .slice(0, 5);

    return { stats, recentCases, recentDocuments, activities, upcomingHearingsList };
  }, []);

  return { data, isLoading: data === undefined };
}
