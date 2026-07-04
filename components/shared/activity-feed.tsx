import {
  FilePlus2,
  Pencil,
  Trash2,
  Upload,
  FileX,
  FileEdit,
  StickyNote,
  DownloadCloud,
  UploadCloud,
  Eraser,
  History,
} from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import type { Activity, ActivityType } from '@/lib/types';
import { formatRelative } from '@/lib/utils/date';

const ICON_MAP: Record<ActivityType, React.ElementType> = {
  case_created: FilePlus2,
  case_edited: Pencil,
  case_deleted: Trash2,
  document_uploaded: Upload,
  document_deleted: FileX,
  document_renamed: FileEdit,
  note_added: StickyNote,
  backup_exported: DownloadCloud,
  backup_imported: UploadCloud,
  data_cleared: Eraser,
};

export function ActivityFeed({ activities }: { activities: Activity[] }) {
  if (activities.length === 0) {
    return <EmptyState icon={History} title="No activity yet" description="Actions you take will show up here." className="py-8" />;
  }

  return (
    <div className="space-y-4">
      {activities.map((a) => {
        const Icon = ICON_MAP[a.type] ?? History;
        return (
          <div key={a.id} className="flex gap-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-foreground">{a.description}</p>
              <p className="text-xs text-muted-foreground">{formatRelative(a.createdAt)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
