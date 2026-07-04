'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/schema';

export interface GlobalSearchResult {
  cases: Array<{ id: string; caseTitle: string; caseNumber: string; matchedIn: string }>;
  notes: Array<{ id: string; caseId: string; text: string; caseTitle?: string }>;
  documents: Array<{ id: string; caseId: string; filename: string; caseTitle?: string }>;
}

export function useGlobalSearch(query: string) {
  const results = useLiveQuery(async () => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const [cases, notes, documents] = await Promise.all([
      db.cases.toArray(),
      db.notes.toArray(),
      db.documents.toArray(),
    ]);

    const activeCases = cases.filter((c) => !c.isDeleted);
    const caseMap = new Map(activeCases.map((c) => [c.id, c]));

    const matchedCases = activeCases
      .filter((c) => {
        const fields = [c.caseNumber, c.clientName, c.caseTitle, c.court, c.judge, c.opponentName];
        return fields.filter(Boolean).some((f) => f!.toLowerCase().includes(q));
      })
      .slice(0, 8)
      .map((c) => ({ id: c.id, caseTitle: c.caseTitle, caseNumber: c.caseNumber, matchedIn: 'Case' }));

    const matchedNotes = notes
      .filter((n) => n.text.toLowerCase().includes(q))
      .slice(0, 8)
      .map((n) => ({ id: n.id, caseId: n.caseId, text: n.text, caseTitle: caseMap.get(n.caseId)?.caseTitle }));

    const matchedDocuments = documents
      .filter((d) => !d.isDeleted && d.filename.toLowerCase().includes(q))
      .slice(0, 8)
      .map((d) => ({ id: d.id, caseId: d.caseId, filename: d.filename, caseTitle: caseMap.get(d.caseId)?.caseTitle }));

    return { cases: matchedCases, notes: matchedNotes, documents: matchedDocuments } as GlobalSearchResult;
  }, [query]);

  return results;
}
