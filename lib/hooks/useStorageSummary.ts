'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db/schema';
import { storageService } from '@/lib/repositories/storageService';

export function useStorageSummary() {
  const [browserEstimate, setBrowserEstimate] = useState<{ usage: number; quota: number } | null>(null);

  useEffect(() => {
    storageService.getEstimate().then(setBrowserEstimate);
  }, []);

  const data = useLiveQuery(async () => {
    const [cases, documents] = await Promise.all([db.cases.toArray(), db.documents.toArray()]);
    const activeCases = cases.filter((c) => !c.isDeleted);
    const activeDocs = documents.filter((d) => !d.isDeleted);
    const deletedDocs = documents.filter((d) => d.isDeleted);

    const documentsSize = activeDocs.reduce((sum, d) => sum + d.size, 0);
    const largestDocuments = [...activeDocs].sort((a, b) => b.size - a.size).slice(0, 5);
    const recentDocuments = [...activeDocs].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 5);

    return {
      caseCount: activeCases.length,
      documentCount: activeDocs.length,
      documentsSize,
      largestDocuments,
      recentDocuments,
      deletedFilesCount: deletedDocs.length,
    };
  }, []);

  return { data, browserEstimate, isLoading: data === undefined };
}
