import { FileText, FileSpreadsheet, FileImage, FileArchive, File, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';

function getFileKind(filename: string, mimeType: string): 'pdf' | 'word' | 'excel' | 'image' | 'zip' | 'text' | 'other' {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (mimeType.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
  if (mimeType === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (['doc', 'docx'].includes(ext) || mimeType.includes('word')) return 'word';
  if (['xls', 'xlsx', 'csv'].includes(ext) || mimeType.includes('sheet') || mimeType.includes('excel')) return 'excel';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) || mimeType.includes('zip') || mimeType.includes('compressed'))
    return 'zip';
  if (['txt', 'md', 'log'].includes(ext) || mimeType.startsWith('text/')) return 'text';
  return 'other';
}

const KIND_STYLES: Record<string, { icon: React.ElementType; className: string }> = {
  pdf: { icon: FileText, className: 'bg-red-50 text-red-600' },
  word: { icon: FileText, className: 'bg-blue-50 text-blue-600' },
  excel: { icon: FileSpreadsheet, className: 'bg-emerald-50 text-emerald-600' },
  image: { icon: FileImage, className: 'bg-violet-50 text-violet-600' },
  zip: { icon: FileArchive, className: 'bg-amber-50 text-amber-600' },
  text: { icon: FileCode, className: 'bg-slate-100 text-slate-600' },
  other: { icon: File, className: 'bg-secondary text-muted-foreground' },
};

export function FileIcon({ filename, mimeType, className }: { filename: string; mimeType: string; className?: string }) {
  const kind = getFileKind(filename, mimeType);
  const { icon: Icon, className: styleClass } = KIND_STYLES[kind];
  return (
    <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', styleClass, className)}>
      <Icon className="h-4.5 w-4.5" />
    </div>
  );
}
