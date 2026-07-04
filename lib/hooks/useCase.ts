'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';

export function useCase(id: string | undefined) {
  const caseItem = useLiveQuery(async () => {
    if (!id) return undefined;
    const found = await db.cases.get(id);
    return found && !found.isDeleted ? found : undefined;
  }, [id]);

  const documents = useLiveQuery(async () => {
    if (!id) return [];
    const docs = await db.documents.where('caseId').equals(id).toArray();
    return docs.filter((d) => !d.isDeleted).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }, [id]);

  const notes = useLiveQuery(async () => {
    if (!id) return [];
    const notes = await db.notes.where('caseId').equals(id).toArray();
    return notes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [id]);

  const activities = useLiveQuery(async () => {
    if (!id) return [];
    const items = await db.activities.where('caseId').equals(id).toArray();
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [id]);

  return {
    caseItem,
    documents: documents ?? [],
    notes: notes ?? [],
    activities: activities ?? [],
    isLoading: caseItem === undefined,
  };
}
