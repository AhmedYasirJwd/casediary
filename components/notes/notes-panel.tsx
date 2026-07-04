'use client';

import { useState } from 'react';
import { StickyNote, Send } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import type { CaseNote } from '@/lib/types';
import { formatDateTime } from '@/lib/utils/date';
import { noteRepository } from '@/lib/repositories';
import { toast } from '@/components/ui/use-toast';

export function NotesPanel({ caseId, notes }: { caseId: string; notes: CaseNote[] }) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleAdd() {
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      await noteRepository.add(caseId, text.trim());
      setText('');
      toast({ title: 'Note added', variant: 'success' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Textarea
          placeholder="Add a note about this case…"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAdd();
          }}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">⌘/Ctrl + Enter to save</p>
          <Button size="sm" onClick={handleAdd} disabled={submitting || !text.trim()}>
            <Send className="h-3.5 w-3.5" /> Add note
          </Button>
        </div>
      </div>

      {notes.length === 0 ? (
        <EmptyState icon={StickyNote} title="No notes yet" description="Keep a running log of updates on this case." className="py-8" />
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="rounded-lg border border-border bg-secondary/30 p-3">
              <p className="whitespace-pre-wrap text-sm text-foreground">{note.text}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">{formatDateTime(note.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
