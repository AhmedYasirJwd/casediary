'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { CaseList } from '@/components/cases/case-list';

export default function CasesPage() {
  return (
    <AppShell title="Cases">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">All cases</h2>
            <p className="text-sm text-muted-foreground">Browse, search, and manage every case in your diary.</p>
          </div>
          <Button asChild>
            <Link href="/cases/new">
              <Plus className="h-4 w-4" />
              New case
            </Link>
          </Button>
        </div>

        <CaseList />
      </div>
    </AppShell>
  );
}
