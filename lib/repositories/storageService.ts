import { caseRepository } from './caseRepository';
import { documentRepository } from './documentRepository';

export const storageService = {
  async getEstimate(): Promise<{ usage: number; quota: number } | null> {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null;
    const estimate = await navigator.storage.estimate();
    return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 };
  },

  async getSummary() {
    const [cases, documents, totalSize, largest, recent, browserEstimate] = await Promise.all([
      caseRepository.listAll(),
      documentRepository.listAll(),
      documentRepository.totalSize(),
      documentRepository.largest(5),
      documentRepository.recent(5),
      this.getEstimate(),
    ]);

    return {
      caseCount: cases.length,
      documentCount: documents.length,
      documentsSize: totalSize,
      largestDocuments: largest,
      recentDocuments: recent,
      browserEstimate,
    };
  },
};
