import { db } from '@/lib/db/schema';
import type { AppSettings } from '@/lib/types';

const SETTINGS_ID = 'app-settings';

const defaultSettings: AppSettings = {
  id: SETTINGS_ID,
  theme: 'light',
  autoBackup: false,
  updatedAt: new Date().toISOString(),
};

export const settingsRepository = {
  async get(): Promise<AppSettings> {
    const existing = await db.settings.get(SETTINGS_ID);
    if (existing) return existing;
    await db.settings.put(defaultSettings);
    return defaultSettings;
  },

  async update(partial: Partial<Omit<AppSettings, 'id'>>): Promise<AppSettings> {
    const current = await this.get();
    const updated: AppSettings = { ...current, ...partial, updatedAt: new Date().toISOString() };
    await db.settings.put(updated);
    return updated;
  },
};
