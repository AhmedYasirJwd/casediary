'use client';

import { useState } from 'react';
import { Paperclip, MoreVertical, Eye, Download, Pencil, Trash2 } from 'lucide-react';
import { FileIcon } from '@/components/shared/file-icon';
import { EmptyState } from '@/components/shared/empty-state';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { CaseDocument } from '@/lib/types';
import { formatBytes } from '@/lib/utils';
import { formatDate } from '@/lib/utils/date';
import { documentRepository } from '@/lib/repositories';
import { toast } from '@/components/ui/use-toast';

export function DocumentList({ documents }: { documents: CaseDocument[] }) {
  const [renameTarget, setRenameTarget] = useState<CaseDocument | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CaseDocument | null>(null);

  function openDocument(doc: CaseDocument) {
    const url = URL.createObjectURL(doc.blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function downloadDocument(doc: CaseDocument) {
    const url = URL.createObjectURL(doc.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function confirmRename() {
    if (!renameTarget || !renameValue.trim()) return;
    await documentRepository.rename(renameTarget.id, renameValue.trim());
    toast({ title: 'File renamed', variant: 'success' });
    setRenameTarget(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await documentRepository.remove(deleteTarget.id);
    toast({ title: 'File deleted', variant: 'success' });
    setDeleteTarget(null);
  }

  if (documents.length === 0) {
    return <EmptyState icon={Paperclip} title="No documents yet" description="Upload files to build this case's document library." className="py-10" />;
  }

  return (
    <>
      <div className="divide-y divide-border rounded-xl border border-border">
        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center gap-3 p-3">
            <FileIcon filename={doc.filename} mimeType={doc.mimeType} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{doc.filename}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(doc.size)} · Uploaded {formatDate(doc.uploadedAt)}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openDocument(doc)}>
                  <Eye className="h-4 w-4" /> Open
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => downloadDocument(doc)}>
                  <Download className="h-4 w-4" /> Download
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setRenameTarget(doc);
                    setRenameValue(doc.filename);
                  }}
                >
                  <Pencil className="h-4 w-4" /> Rename
                </DropdownMenuItem>
                <DropdownMenuItem destructive onClick={() => setDeleteTarget(doc)}>
                  <Trash2 className="h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>

      <Dialog open={!!renameTarget} onOpenChange={(v) => !v && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename file</DialogTitle>
          </DialogHeader>
          <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button onClick={confirmRename}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this file?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleteTarget?.filename}" will be permanently removed from this case. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
