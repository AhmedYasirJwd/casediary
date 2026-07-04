'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Database,
  FolderKanban,
  Paperclip,
  DownloadCloud,
  UploadCloud,
  Trash2,
  Eraser,
  HardDrive,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { FileIcon } from '@/components/shared/file-icon';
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
import { StatCard } from '@/components/dashboard/stat-card';
import { useStorageSummary } from '@/lib/hooks/useStorageSummary';
import { backupService } from '@/lib/repositories';
import { formatBytes } from '@/lib/utils';
import { formatDate } from '@/lib/utils/date';
import { toast } from '@/components/ui/use-toast';

export default function StoragePage() {
  const { data, browserEstimate, isLoading } = useStorageSummary();
  const importInputRef = useRef<HTMLInputElement>(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [importConfirmFile, setImportConfirmFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    setBusy(true);
    try {
      const blob = await backupService.exportBackup();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `casediary-backup-${formatDate(new Date().toISOString(), 'yyyy-MM-dd')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast({ title: 'Backup exported', variant: 'success' });
    } catch {
      toast({ title: 'Export failed', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  }

  async function confirmImport() {
    if (!importConfirmFile) return;
    setBusy(true);
    try {
      const result = await backupService.importBackup(importConfirmFile);
      toast({
        title: 'Backup restored',
        description: `${result.cases} cases, ${result.documents} documents, ${result.notes} notes`,
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Import failed',
        description: err instanceof Error ? err.message : 'The file could not be read.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
      setImportConfirmFile(null);
      if (importInputRef.current) importInputRef.current.value = '';
    }
  }

  async function handleDeleteAll() {
    setBusy(true);
    try {
      await backupService.deleteAllData();
      toast({ title: 'All data deleted', variant: 'success' });
    } finally {
      setBusy(false);
      setDeleteAllOpen(false);
    }
  }

  async function handleClearDeleted() {
    const count = await backupService.clearDeletedFiles();
    toast({ title: count > 0 ? `Cleared ${count} deleted file(s)` : 'Nothing to clear', variant: 'success' });
  }

  const usagePercent = browserEstimate?.quota
    ? Math.min(100, Math.round((browserEstimate.usage / browserEstimate.quota) * 100))
    : data
    ? Math.min(100, Math.round((data.documentsSize / (500 * 1024 * 1024)) * 100))
    : 0;

  return (
    <AppShell title="Storage">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Storage manager</h2>
          <p className="text-sm text-muted-foreground">Everything is stored locally in this browser — nothing leaves your device.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <HardDrive className="h-4 w-4" /> Storage used
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {isLoading ? (
              <Skeleton className="h-6 w-full" />
            ) : (
              <>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-foreground">
                    {formatBytes(browserEstimate?.usage ?? data?.documentsSize ?? 0)} used
                  </span>
                  <span className="text-muted-foreground">
                    {browserEstimate?.quota
                      ? `of ${formatBytes(browserEstimate.quota)} available`
                      : 'Estimate — exact browser quota unavailable'}
                  </span>
                </div>
                <Progress value={usagePercent} />
              </>
            )}
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-2">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Cases" value={data!.caseCount} icon={FolderKanban} accent="primary" />
            <StatCard label="Documents" value={data!.documentCount} icon={Paperclip} />
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-foreground">Largest documents</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {isLoading ? (
                <Skeleton className="h-32" />
              ) : data!.largestDocuments.length === 0 ? (
                <EmptyState icon={Paperclip} title="No documents yet" className="py-8" />
              ) : (
                <div className="divide-y divide-border">
                  {data!.largestDocuments.map((d) => (
                    <Link key={d.id} href={`/cases/${d.caseId}`} className="flex items-center gap-3 py-3">
                      <FileIcon filename={d.filename} mimeType={d.mimeType} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.filename}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatBytes(d.size)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold text-foreground">Recently uploaded</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {isLoading ? (
                <Skeleton className="h-32" />
              ) : data!.recentDocuments.length === 0 ? (
                <EmptyState icon={Paperclip} title="No documents yet" className="py-8" />
              ) : (
                <div className="divide-y divide-border">
                  {data!.recentDocuments.map((d) => (
                    <Link key={d.id} href={`/cases/${d.caseId}`} className="flex items-center gap-3 py-3">
                      <FileIcon filename={d.filename} mimeType={d.mimeType} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.filename}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(d.uploadedAt)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-foreground">Backup & data management</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 pt-0">
            <Button variant="outline" onClick={handleExport} disabled={busy}>
              <DownloadCloud className="h-4 w-4" /> Export backup
            </Button>
            <Button variant="outline" onClick={() => importInputRef.current?.click()} disabled={busy}>
              <UploadCloud className="h-4 w-4" /> Import backup
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImportConfirmFile(file);
              }}
            />
            <Button variant="outline" onClick={handleClearDeleted} disabled={busy}>
              <Eraser className="h-4 w-4" /> Clear deleted files
            </Button>
            <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setDeleteAllOpen(true)} disabled={busy}>
              <Trash2 className="h-4 w-4" /> Delete all data
            </Button>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!importConfirmFile} onOpenChange={(v) => !v && setImportConfirmFile(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace all existing data?</AlertDialogTitle>
            <AlertDialogDescription>
              Importing "{importConfirmFile?.name}" will permanently replace every case, note, document, and
              activity currently stored in this browser. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport}>Replace data</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteAllOpen} onOpenChange={setDeleteAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all application data?</AlertDialogTitle>
            <AlertDialogDescription>
              Every case, note, document, and activity log entry will be permanently deleted from this browser.
              Consider exporting a backup first. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDeleteAll}>
              Delete everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
