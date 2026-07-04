import { db } from '@/lib/db/schema';
import type { Activity, ActivityType } from '@/lib/types';
import { generateId } from '@/lib/utils';

export const activityRepository = {
  async log(type: ActivityType, description: string, caseId?: string, caseTitle?: string): Promise<Activity> {
    const activity: Activity = {
      id: generateId(),
      type,
      caseId,
      caseTitle,
      description,
      createdAt: new Date().toISOString(),
    };
    await db.activities.add(activity);
    return activity;
  },

  async list(limit = 50): Promise<Activity[]> {
    return db.activities.orderBy('createdAt').reverse().limit(limit).toArray();
  },

  async listForCase(caseId: string): Promise<Activity[]> {
    const items = await db.activities.where('caseId').equals(caseId).toArray();
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async clearAll(): Promise<void> {
    await db.activities.clear();
  },
};
