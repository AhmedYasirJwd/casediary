import Link from 'next/link';
import { Paperclip } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { FileIcon } from '@/components/shared/file-icon';
import type { CaseDocument } from '@/lib/types';
import { formatBytes } from '@/lib/utils';
import { formatRelative } from '@/lib/utils/date';

export function RecentDocumentsCard({ documents }: { documents: CaseDocument[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-foreground">Recently added documents</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {documents.length === 0 ? (
          <EmptyState icon={Paperclip} title="No documents uploaded yet" className="py-8" />
        ) : (
          <div className="divide-y divide-border">
            {documents.map((d) => (
              <Link key={d.id} href={`/cases/${d.caseId}`} className="flex items-center gap-3 py-3">
                <FileIcon filename={d.filename} mimeType={d.mimeType} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{d.filename}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(d.size)} · {formatRelative(d.uploadedAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
