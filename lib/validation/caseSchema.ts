import { z } from 'zod';

export const caseFormSchema = z.object({
  caseNumber: z.string().min(1, 'Case number is required'),
  caseTitle: z.string().min(1, 'Case title is required'),
  clientName: z.string().min(1, 'Client name is required'),
  clientPhone: z.string().optional(),
  clientEmail: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  court: z.string().optional(),
  judge: z.string().optional(),
  opponentName: z.string().optional(),
  opponentLawyer: z.string().optional(),
  caseType: z.string().optional(),
  status: z.enum(['open', 'pending', 'closed', 'archived']),
  filingDate: z.string().optional(),
  nextHearingDate: z.string().optional(),
  notes: z.string().optional(),
});

export type CaseFormValues = z.infer<typeof caseFormSchema>;

export const CASE_FORM_DEFAULTS: CaseFormValues = {
  caseNumber: '',
  caseTitle: '',
  clientName: '',
  clientPhone: '',
  clientEmail: '',
  court: '',
  judge: '',
  opponentName: '',
  opponentLawyer: '',
  caseType: '',
  status: 'open',
  filingDate: '',
  nextHearingDate: '',
  notes: '',
};
