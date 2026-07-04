import Dexie, { type Table } from 'dexie';
import type { Case, CaseDocument, CaseNote, Activity, AppSettings } from '@/lib/types';

export class CaseDiaryDatabase extends Dexie {
  cases!: Table<Case, string>;
  documents!: Table<CaseDocument, string>;
  notes!: Table<CaseNote, string>;
  activities!: Table<Activity, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('CaseDiaryDB');

    this.version(1).stores({
      cases: 'id, caseNumber, caseTitle, clientName, court, status, nextHearingDate, createdAt, isDeleted',
      documents: 'id, caseId, filename, uploadedAt, isDeleted',
      notes: 'id, caseId, createdAt',
      activities: 'id, type, caseId, createdAt',
      settings: 'id',
    });
  }
}

// Single shared instance across the app (client-side only).
export const db = new CaseDiaryDatabase();
