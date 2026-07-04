import { db } from '@/lib/db/schema';
import type { CaseNote } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { activityRepository } from './activityRepository';
import { caseRepository } from './caseRepository';

export const noteRepository = {
  async add(caseId: string, text: string): Promise<CaseNote> {
    const note: CaseNote = {
      id: generateId(),
      caseId,
      text,
      createdAt: new Date().toISOString(),
    };
    await db.notes.add(note);
    const parentCase = await caseRepository.getById(caseId);
    await activityRepository.log(
      'note_added',
      `Added a note${parentCase ? ` to ${parentCase.caseTitle}` : ''}`,
      caseId,
      parentCase?.caseTitle
    );
    return note;
  },

  async listForCase(caseId: string): Promise<CaseNote[]> {
    const notes = await db.notes.where('caseId').equals(caseId).toArray();
    return notes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async remove(id: string): Promise<void> {
    await db.notes.delete(id);
  },

  async search(query: string): Promise<CaseNote[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const all = await db.notes.toArray();
    return all.filter((n) => n.text.toLowerCase().includes(q));
  },
};
