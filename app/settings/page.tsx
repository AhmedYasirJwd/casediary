'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon, Laptop, Scale, RefreshCcw } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/layout/theme-provider';
import { settingsRepository } from '@/lib/repositories';
import { toast } from '@/components/ui/use-toast';

const APP_VERSION = '1.0.0';

const THEME_OPTIONS = [
  { value: 'light' as const, label: 'Light', icon: Sun },
  { value: 'dark' as const, label: 'Dark', icon: Moon },
  { value: 'system' as const, label: 'System', icon: Laptop },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [autoBackup, setAutoBackup] = useState(false);

  useEffect(() => {
    settingsRepository.get().then((s) => setAutoBackup(s.autoBackup));
  }, []);

  async function toggleAutoBackup(value: boolean) {
    setAutoBackup(value);
    await settingsRepository.update({ autoBackup: value });
    toast({
      title: value ? 'Auto backup enabled' : 'Auto backup disabled',
      description: value ? 'Reminders will appear here in a future update.' : undefined,
    });
  }

  return (
    <AppShell title="Settings">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Settings</h2>
          <p className="text-sm text-muted-foreground">Personalize CaseDiary to fit how you work.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-foreground">Appearance</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-3 gap-3">
              {THEME_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors',
                      active ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-secondary'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-foreground">Backups</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="auto-backup">Auto backup reminders</Label>
                <p className="text-xs text-muted-foreground">Get reminded to export a backup periodically.</p>
              </div>
              <Switch id="auto-backup" checked={autoBackup} onCheckedChange={toggleAutoBackup} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-foreground">About</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Scale className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="font-medium text-foreground">CaseDiary</p>
                <p className="text-xs">Version {APP_VERSION}</p>
              </div>
            </div>
            <p>
              CaseDiary is an offline-first case diary built for lawyers. All data stays in this browser — nothing
              is ever uploaded to a server.
            </p>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              <RefreshCcw className="h-3.5 w-3.5" /> Check for updates
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
