import { db } from '@/lib/db/schema';
import type { Case, NewCaseInput, CaseWithStats } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { activityRepository } from './activityRepository';

export type CaseSortOption = 'newest' | 'oldest' | 'nextHearing' | 'status';

async function withDocumentCounts(cases: Case[]): Promise<CaseWithStats[]> {
  const docs = await db.documents.toArray();
  const counts = new Map<string, number>();
  for (const doc of docs) {
    if (doc.isDeleted) continue;
    counts.set(doc.caseId, (counts.get(doc.caseId) ?? 0) + 1);
  }
  return cases.map((c) => ({ ...c, documentCount: counts.get(c.id) ?? 0 }));
}

export const caseRepository = {
  async create(input: NewCaseInput): Promise<Case> {
    const now = new Date().toISOString();
    const newCase: Case = {
      ...input,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      isDeleted: false,
    };
    await db.cases.add(newCase);
    await activityRepository.log('case_created', `Case "${newCase.caseTitle}" was created`, newCase.id, newCase.caseTitle);
    return newCase;
  },

  async update(id: string, input: Partial<NewCaseInput>): Promise<Case | undefined> {
    const existing = await db.cases.get(id);
    if (!existing) return undefined;
    const updated: Case = { ...existing, ...input, updatedAt: new Date().toISOString() };
    await db.cases.put(updated);
    await activityRepository.log('case_edited', `Case "${updated.caseTitle}" was updated`, updated.id, updated.caseTitle);
    return updated;
  },

  async softDelete(id: string): Promise<void> {
    const existing = await db.cases.get(id);
    if (!existing) return;
    await db.cases.update(id, { isDeleted: true, updatedAt: new Date().toISOString() });
    await activityRepository.log('case_deleted', `Case "${existing.caseTitle}" was deleted`, id, existing.caseTitle);
  },

  async getById(id: string): Promise<Case | undefined> {
    return db.cases.get(id);
  },

  async listAll(): Promise<Case[]> {
    const all = await db.cases.toArray();
    return all.filter((c) => !c.isDeleted);
  },

  async listAllWithStats(sort: CaseSortOption = 'newest'): Promise<CaseWithStats[]> {
    const cases = await this.listAll();
    const withStats = await withDocumentCounts(cases);
    return sortCases(withStats, sort);
  },

  async search(query: string): Promise<CaseWithStats[]> {
    const all = await this.listAll();
    const q = query.trim().toLowerCase();
    const filtered = q
      ? all.filter((c) =>
          [c.caseNumber, c.clientName, c.caseTitle, c.court]
            .filter(Boolean)
            .some((field) => field!.toLowerCase().includes(q))
        )
      : all;
    return withDocumentCounts(filtered);
  },

  async stats() {
    const all = await this.listAll();
    const now = new Date();
    const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    return {
      total: all.length,
      open: all.filter((c) => c.status === 'open' || c.status === 'pending').length,
      closed: all.filter((c) => c.status === 'closed' || c.status === 'archived').length,
      upcomingHearings: all.filter(
        (c) => c.nextHearingDate && new Date(c.nextHearingDate) >= now && new Date(c.nextHearingDate) <= in14Days
      ).length,
    };
  },

  async recent(limit = 5): Promise<Case[]> {
    const all = await this.listAll();
    return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  },
};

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
