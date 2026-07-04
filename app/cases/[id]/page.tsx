'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Pencil,
  Trash2,
  FilePlus2,
  DownloadCloud,
  Building2,
  Gavel,
  Users,
  Phone,
  Mail,
  CalendarDays,
} from 'lucide-react';
import JSZip from 'jszip';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { StatusBadge } from '@/components/shared/status-badge';
import { ActivityFeed } from '@/components/shared/activity-feed';
import { Skeleton } from '@/components/ui/skeleton';
import { CaseForm } from '@/components/cases/case-form';
import { DocumentUploader } from '@/components/documents/document-uploader';
import { DocumentList } from '@/components/documents/document-list';
import { NotesPanel } from '@/components/notes/notes-panel';
import { useCase } from '@/lib/hooks/useCase';
import { caseRepository } from '@/lib/repositories';
import { toast } from '@/components/ui/use-toast';
import { formatDate } from '@/lib/utils/date';
import type { CaseFormValues } from '@/lib/validation/caseSchema';

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground">{value || '—'}</p>
      </div>
    </div>
  );
}

export default function CaseDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { caseItem, documents, notes, activities, isLoading } = useCase(params.id);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function handleUpdate(values: CaseFormValues) {
    if (!caseItem) return;
    await caseRepository.update(caseItem.id, { ...values, clientEmail: values.clientEmail || undefined });
    toast({ title: 'Case updated', variant: 'success' });
    setEditOpen(false);
  }

  async function handleDelete() {
    if (!caseItem) return;
    await caseRepository.softDelete(caseItem.id);
    toast({ title: 'Case deleted', variant: 'success' });
    router.push('/cases');
  }

  async function handleDownloadAll() {
    if (!caseItem || documents.length === 0) return;
    setDownloading(true);
    try {
      const zip = new JSZip();
      documents.forEach((doc) => zip.file(doc.filename, doc.blob));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${caseItem.caseNumber || caseItem.caseTitle}-documents.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setDownloading(false);
    }
  }

  if (isLoading) {
    return (
      <AppShell title="Case details">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-48 w-full" />
        </div>
      </AppShell>
    );
  }

  if (!caseItem) {
    return (
      <AppShell title="Case not found">
        <p className="text-sm text-muted-foreground">This case doesn't exist or has been deleted.</p>
      </AppShell>
    );
  }

  return (
    <AppShell title="Case details">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">{caseItem.caseTitle}</h2>
              <StatusBadge status={caseItem.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {caseItem.caseNumber} · Created {formatDate(caseItem.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-3.5 w-3.5" /> Edit case
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadAll} disabled={downloading || documents.length === 0}>
              <DownloadCloud className="h-3.5 w-3.5" /> Download all
            </Button>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </div>

        <Tabs defaultValue="information">
          <TabsList>
            <TabsTrigger value="information">Information</TabsTrigger>
            <TabsTrigger value="notes">Notes ({notes.length})</TabsTrigger>
            <TabsTrigger value="documents">Documents ({documents.length})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="information">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
                  <InfoRow icon={Building2} label="Court" value={caseItem.court} />
                  <InfoRow icon={Gavel} label="Judge" value={caseItem.judge} />
                  <InfoRow icon={CalendarDays} label="Filing date" value={formatDate(caseItem.filingDate)} />
                  <InfoRow icon={CalendarDays} label="Next hearing" value={formatDate(caseItem.nextHearingDate)} />
                  <InfoRow icon={Users} label="Opponent" value={caseItem.opponentName} />
                  <InfoRow icon={Gavel} label="Opponent's lawyer" value={caseItem.opponentLawyer} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
                  <InfoRow icon={Users} label="Client" value={caseItem.clientName} />
                  <InfoRow icon={Phone} label="Phone" value={caseItem.clientPhone} />
                  <InfoRow icon={Mail} label="Email" value={caseItem.clientEmail} />
                  <InfoRow icon={Building2} label="Case type" value={caseItem.caseType} />
                </CardContent>
              </Card>
              {caseItem.notes && (
                <Card className="lg:col-span-2">
                  <CardContent className="p-5">
                    <p className="mb-1 text-xs text-muted-foreground">General notes</p>
                    <p className="whitespace-pre-wrap text-sm text-foreground">{caseItem.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardContent className="p-5">
                <NotesPanel caseId={caseItem.id} notes={notes} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <div className="space-y-4">
              <DocumentUploader caseId={caseItem.id} />
              <DocumentList documents={documents} />
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardContent className="p-5">
                <ActivityFeed activities={activities} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit case</DialogTitle>
          </DialogHeader>
          <CaseForm
            defaultValues={{ ...caseItem, clientEmail: caseItem.clientEmail ?? '' }}
            onSubmit={handleUpdate}
            onCancel={() => setEditOpen(false)}
            submitLabel="Save changes"
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this case?</AlertDialogTitle>
            <AlertDialogDescription>
              "{caseItem.caseTitle}" and its notes will be removed from your active case list. Documents remain in
              storage until cleared from the Storage page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Delete case
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
