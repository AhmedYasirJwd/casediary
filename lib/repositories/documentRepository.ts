import { db } from '@/lib/db/schema';
import type { CaseDocument } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { activityRepository } from './activityRepository';
import { caseRepository } from './caseRepository';

export const documentRepository = {
  async upload(caseId: string, file: File): Promise<CaseDocument> {
    const doc: CaseDocument = {
      id: generateId(),
      caseId,
      filename: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      blob: file,
      uploadedAt: new Date().toISOString(),
      isDeleted: false,
    };
    await db.documents.add(doc);
    const parentCase = await caseRepository.getById(caseId);
    await activityRepository.log(
      'document_uploaded',
      `Uploaded "${file.name}"${parentCase ? ` to ${parentCase.caseTitle}` : ''}`,
      caseId,
      parentCase?.caseTitle
    );
    return doc;
  },

  async uploadMany(caseId: string, files: File[]): Promise<CaseDocument[]> {
    const results: CaseDocument[] = [];
    for (const file of files) {
      results.push(await this.upload(caseId, file));
    }
    return results;
  },

  async listForCase(caseId: string): Promise<CaseDocument[]> {
    const docs = await db.documents.where('caseId').equals(caseId).toArray();
    return docs.filter((d) => !d.isDeleted).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  },

  async listAll(): Promise<CaseDocument[]> {
    const docs = await db.documents.toArray();
    return docs.filter((d) => !d.isDeleted);
  },

  async rename(id: string, newFilename: string): Promise<void> {
    const doc = await db.documents.get(id);
    if (!doc) return;
    await db.documents.update(id, { filename: newFilename });
    const parentCase = await caseRepository.getById(doc.caseId);
    await activityRepository.log(
      'document_renamed',
      `Renamed "${doc.filename}" to "${newFilename}"`,
      doc.caseId,
      parentCase?.caseTitle
    );
  },

  async remove(id: string): Promise<void> {
    const doc = await db.documents.get(id);
    if (!doc) return;
    await db.documents.delete(id);
    const parentCase = await caseRepository.getById(doc.caseId);
    await activityRepository.log(
      'document_deleted',
      `Deleted "${doc.filename}"`,
      doc.caseId,
      parentCase?.caseTitle
    );
  },

  async getById(id: string): Promise<CaseDocument | undefined> {
    return db.documents.get(id);
  },

  async totalSize(): Promise<number> {
    const docs = await this.listAll();
    return docs.reduce((sum, d) => sum + d.size, 0);
  },

  async largest(limit = 5): Promise<CaseDocument[]> {
    const docs = await this.listAll();
    return docs.sort((a, b) => b.size - a.size).slice(0, limit);
  },

  async recent(limit = 5): Promise<CaseDocument[]> {
    const docs = await this.listAll();
    return docs.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, limit);
  },
};
