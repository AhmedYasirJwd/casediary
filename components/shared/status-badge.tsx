import { Badge } from '@/components/ui/badge';
import type { CaseStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const STATUS_CONFIG: Record<CaseStatus, { label: string; className: string }> = {
  open: { label: 'Open', className: 'bg-primary/10 text-primary' },
  pending: { label: 'Pending', className: 'bg-warning/10 text-warning' },
  closed: { label: 'Closed', className: 'bg-success/10 text-success' },
  archived: { label: 'Archived', className: 'bg-muted text-muted-foreground' },
};

export function StatusBadge({ status, className }: { status: CaseStatus; className?: string }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.open;
  return (
    <Badge className={cn('border-transparent font-medium', config.className, className)}>{config.label}</Badge>
  );
}

export const CASE_STATUS_OPTIONS: Array<{ value: CaseStatus; label: string }> = [
  { value: 'open', label: 'Open' },
  { value: 'pending', label: 'Pending' },
  { value: 'closed', label: 'Closed' },
  { value: 'archived', label: 'Archived' },
];
