'use client';

import { useCallback, useRef, useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { documentRepository } from '@/lib/repositories';
import { toast } from '@/components/ui/use-toast';

export function DocumentUploader({ caseId }: { caseId: string }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setUploading(true);
      try {
        const files = Array.from(fileList);
        await documentRepository.uploadMany(caseId, files);
        toast({
          title: files.length > 1 ? `${files.length} files uploaded` : 'File uploaded',
          description: files.map((f) => f.name).join(', '),
          variant: 'success',
        });
      } catch (err) {
        toast({ title: 'Upload failed', description: 'Please try again.', variant: 'destructive' });
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = '';
      }
    },
    [caseId]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 px-4 py-8 text-center transition-colors',
        dragActive && 'border-primary bg-primary/5'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {uploading ? (
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      ) : (
        <UploadCloud className="h-6 w-6 text-muted-foreground" />
      )}
      <p className="text-sm font-medium text-foreground">
        {uploading ? 'Uploading…' : 'Drop files here or click to browse'}
      </p>
      <p className="text-xs text-muted-foreground">PDF, Word, Excel, images, ZIP, TXT, and more</p>
    </div>
  );
}
