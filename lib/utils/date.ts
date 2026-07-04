import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export function formatDate(dateStr?: string, pattern = 'MMM d, yyyy'): string {
  if (!dateStr) return '—';
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return format(date, pattern);
}

export function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return format(date, "MMM d, yyyy 'at' h:mm a");
}

export function formatRelative(dateStr?: string): string {
  if (!dateStr) return '—';
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return formatDistanceToNow(date, { addSuffix: true });
}

export function toDateInputValue(dateStr?: string): string {
  if (!dateStr) return '';
  const date = parseISO(dateStr);
  if (!isValid(date)) return '';
  return format(date, 'yyyy-MM-dd');
}
