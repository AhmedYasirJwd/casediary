import { db } from '@/lib/db/schema';
import type { BackupPayload } from '@/lib/types';
import { activityRepository } from './activityRepository';

const APP_VERSION = '1.0.0';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1] ?? '');
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteChars = atob(base64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  return new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
}

export const backupService = {
  async exportBackup(): Promise<Blob> {
    const [cases, notes, documents, activities, settings] = await Promise.all([
      db.cases.toArray(),
      db.notes.toArray(),
      db.documents.toArray(),
      db.activities.toArray(),
      db.settings.toArray(),
    ]);

    const documentsWithData = await Promise.all(
      documents.map(async (doc) => {
        const { blob, ...rest } = doc;
        const data = await blobToBase64(blob);
        return { ...rest, data };
      })
    );

    const payload: BackupPayload = {
      meta: { app: 'CaseDiary', version: APP_VERSION, exportedAt: new Date().toISOString() },
      cases,
      notes,
      documents: documentsWithData,
      activities,
      settings,
    };

    await activityRepository.log('backup_exported', 'Exported a full backup');

    return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  },

  async importBackup(file: File): Promise<{ cases: number; documents: number; notes: number }> {
    const text = await file.text();
    const payload = JSON.parse(text) as BackupPayload;

    if (!payload?.meta || payload.meta.app !== 'CaseDiary') {
      throw new Error('This file is not a valid CaseDiary backup.');
    }

    await db.transaction('rw', db.cases, db.notes, db.documents, db.activities, db.settings, async () => {
      await Promise.all([
        db.cases.clear(),
        db.notes.clear(),
        db.documents.clear(),
        db.activities.clear(),
        db.settings.clear(),
      ]);

      await db.cases.bulkAdd(payload.cases);
      await db.notes.bulkAdd(payload.notes);
      if (payload.settings?.length) await db.settings.bulkAdd(payload.settings);

      const restoredDocs = payload.documents.map((d) => {
        const { data, ...rest } = d;
        return { ...rest, blob: base64ToBlob(data, d.mimeType) };
      });
      await db.documents.bulkAdd(restoredDocs);

      if (payload.activities?.length) await db.activities.bulkAdd(payload.activities);
    });

    await activityRepository.log('backup_imported', `Restored backup with ${payload.cases.length} case(s)`);

    return {
      cases: payload.cases.length,
      documents: payload.documents.length,
      notes: payload.notes.length,
    };
  },

  async deleteAllData(): Promise<void> {
    await db.transaction('rw', db.cases, db.notes, db.documents, db.activities, db.settings, async () => {
      await Promise.all([db.cases.clear(), db.notes.clear(), db.documents.clear(), db.activities.clear()]);
    });
    await activityRepository.log('data_cleared', 'All application data was deleted');
  },

  async clearDeletedFiles(): Promise<number> {
    const docs = await db.documents.toArray();
    const deleted = docs.filter((d) => d.isDeleted);
    await db.documents.bulkDelete(deleted.map((d) => d.id));
    return deleted.length;
  },
};
