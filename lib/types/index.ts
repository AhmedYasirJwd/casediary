export type CaseStatus = 'open' | 'pending' | 'closed' | 'archived';

export interface Case {
  id: string;
  caseNumber: string;
  caseTitle: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  court?: string;
  judge?: string;
  opponentName?: string;
  opponentLawyer?: string;
  caseType?: string;
  status: CaseStatus;
  filingDate?: string; // ISO date
  nextHearingDate?: string; // ISO date
  notes?: string; // general description, separate from the Notes log
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
  isDeleted?: boolean;
}

export type NewCaseInput = Omit<Case, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>;

export interface CaseDocument {
  id: string;
  caseId: string;
  filename: string;
  mimeType: string;
  size: number;
  blob: Blob;
  uploadedAt: string; // ISO datetime
  isDeleted?: boolean;
}

export interface CaseNote {
  id: string;
  caseId: string;
  text: string;
  createdAt: string; // ISO datetime
}

export type ActivityType =
  | 'case_created'
  | 'case_edited'
  | 'case_deleted'
  | 'document_uploaded'
  | 'document_deleted'
  | 'document_renamed'
  | 'note_added'
  | 'backup_exported'
  | 'backup_imported'
  | 'data_cleared';

export interface Activity {
  id: string;
  type: ActivityType;
  caseId?: string;
  caseTitle?: string;
  description: string;
  createdAt: string; // ISO datetime
}

export interface AppSettings {
  id: string; // fixed 'app-settings'
  theme: 'light' | 'dark' | 'system';
  autoBackup: boolean;
  updatedAt: string;
}

export interface CaseWithStats extends Case {
  documentCount: number;
}

export interface BackupPayload {
  meta: {
    app: 'CaseDiary';
    version: string;
    exportedAt: string;
  };
  cases: Case[];
  notes: CaseNote[];
  documents: Array<Omit<CaseDocument, 'blob'> & { data: string }>; // base64
  activities: Activity[];
  settings: AppSettings[];
}
