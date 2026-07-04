'use client';

import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { CaseForm } from '@/components/cases/case-form';
import { caseRepository } from '@/lib/repositories';
import { toast } from '@/components/ui/use-toast';
import type { CaseFormValues } from '@/lib/validation/caseSchema';

export default function NewCasePage() {
  const router = useRouter();

  async function handleSubmit(values: CaseFormValues) {
    try {
      const created = await caseRepository.create({
        ...values,
        clientEmail: values.clientEmail || undefined,
      });
      toast({ title: 'Case created', description: `"${created.caseTitle}" was added to your diary.`, variant: 'success' });
      router.push(`/cases/${created.id}`);
    } catch (err) {
      toast({ title: 'Could not create case', description: 'Please try again.', variant: 'destructive' });
    }
  }

  return (
    <AppShell title="New Case">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Create a new case</h2>
          <p className="text-sm text-muted-foreground">Fields marked with * are required.</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <CaseForm onSubmit={handleSubmit} onCancel={() => router.push('/cases')} submitLabel="Create case" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
