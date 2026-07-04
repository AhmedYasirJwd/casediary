'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { caseFormSchema, type CaseFormValues, CASE_FORM_DEFAULTS } from '@/lib/validation/caseSchema';
import { CASE_STATUS_OPTIONS } from '@/components/shared/status-badge';

interface CaseFormProps {
  defaultValues?: Partial<CaseFormValues>;
  onSubmit: (values: CaseFormValues) => Promise<void> | void;
  onCancel: () => void;
  submitLabel?: string;
}

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function CaseForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save case' }: CaseFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CaseFormValues>({
    resolver: zodResolver(caseFormSchema),
    defaultValues: { ...CASE_FORM_DEFAULTS, ...defaultValues },
  });

  const status = watch('status');

  return (
    <form
      onSubmit={handleSubmit(async (values) => onSubmit(values))}
      className="space-y-8"
    >
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Case information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Case number" htmlFor="caseNumber" required error={errors.caseNumber?.message}>
            <Input id="caseNumber" placeholder="e.g. CV-2026-0142" {...register('caseNumber')} />
          </Field>
          <Field label="Case title" htmlFor="caseTitle" required error={errors.caseTitle?.message}>
            <Input id="caseTitle" placeholder="e.g. Malik vs. Askari Traders" {...register('caseTitle')} />
          </Field>
          <Field label="Case type" htmlFor="caseType" error={errors.caseType?.message}>
            <Input id="caseType" placeholder="e.g. Civil, Criminal, Family" {...register('caseType')} />
          </Field>
          <Field label="Status" htmlFor="status" error={errors.status?.message}>
            <Select value={status} onValueChange={(v) => setValue('status', v as CaseFormValues['status'])}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CASE_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Court" htmlFor="court" error={errors.court?.message}>
            <Input id="court" placeholder="e.g. Sindh High Court" {...register('court')} />
          </Field>
          <Field label="Judge" htmlFor="judge" error={errors.judge?.message}>
            <Input id="judge" placeholder="Presiding judge" {...register('judge')} />
          </Field>
          <Field label="Filing date" htmlFor="filingDate" error={errors.filingDate?.message}>
            <Input id="filingDate" type="date" {...register('filingDate')} />
          </Field>
          <Field label="Next hearing date" htmlFor="nextHearingDate" error={errors.nextHearingDate?.message}>
            <Input id="nextHearingDate" type="date" {...register('nextHearingDate')} />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Client details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Client name" htmlFor="clientName" required error={errors.clientName?.message}>
            <Input id="clientName" placeholder="Full name" {...register('clientName')} />
          </Field>
          <Field label="Client phone" htmlFor="clientPhone" error={errors.clientPhone?.message}>
            <Input id="clientPhone" placeholder="e.g. 0300-1234567" {...register('clientPhone')} />
          </Field>
          <Field label="Client email" htmlFor="clientEmail" error={errors.clientEmail?.message}>
            <Input id="clientEmail" type="email" placeholder="name@example.com" {...register('clientEmail')} />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Opposing party</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Opponent name" htmlFor="opponentName" error={errors.opponentName?.message}>
            <Input id="opponentName" {...register('opponentName')} />
          </Field>
          <Field label="Opponent lawyer" htmlFor="opponentLawyer" error={errors.opponentLawyer?.message}>
            <Input id="opponentLawyer" {...register('opponentLawyer')} />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Notes</h3>
        <Field label="General notes" htmlFor="notes" error={errors.notes?.message}>
          <Textarea id="notes" rows={4} placeholder="Any background context worth remembering…" {...register('notes')} />
        </Field>
      </section>

      <div className="flex justify-end gap-2 border-t border-border pt-5">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4" />
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
