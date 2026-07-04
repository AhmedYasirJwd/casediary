'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { db } from '@/lib/db/schema';
import type { CaseSortOption } from '@/lib/repositories/caseRepository';
import type { CaseWithStats } from '@/lib/types';

function sortCases(cases: CaseWithStats[], sort: CaseSortOption): CaseWithStats[] {
  const copy = [...cases];
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'oldest':
      return copy.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    case 'nextHearing':
      return copy.sort((a, b) => {
        if (!a.nextHearingDate) return 1;
        if (!b.nextHearingDate) return -1;
        return a.nextHearingDate.localeCompare(b.nextHearingDate);
      });
    case 'status':
      return copy.sort((a, b) => a.status.localeCompare(b.status));
    default:
      return copy;
  }
}

export function useCaseList() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<CaseSortOption>('newest');

  const data = useLiveQuery(async () => {
    const [cases, documents] = await Promise.all([db.cases.toArray(), db.documents.toArray()]);
    const active = cases.filter((c) => !c.isDeleted);

    const docCounts = new Map<string, number>();
    for (const doc of documents) {
      if (doc.isDeleted) continue;
      docCounts.set(doc.caseId, (docCounts.get(doc.caseId) ?? 0) + 1);
    }

    const withStats: CaseWithStats[] = active.map((c) => ({ ...c, documentCount: docCounts.get(c.id) ?? 0 }));
    return withStats;
  }, []);

  const filtered = useMemo(() => {
    if (!data) return undefined;
    const q = search.trim().toLowerCase();
    const matched = q
      ? data.filter((c) =>
          [c.caseNumber, c.clientName, c.caseTitle, c.court].filter(Boolean).some((f) => f!.toLowerCase().includes(q))
        )
      : data;
    return sortCases(matched, sort);
  }, [data, search, sort]);

  return {
    cases: filtered,
    isLoading: data === undefined,
    search,
    setSearch,
    sort,
    setSort,
  };
}
