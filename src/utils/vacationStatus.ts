import { Archive, CalendarCheck, CalendarClock, type LucideIcon } from 'lucide-react';
import { Vacation, VacationStatus } from '../types';

export const STATUS_ORDER: VacationStatus[] = ['active', 'planning', 'archived'];

export interface VacationStatusMeta {
  status: VacationStatus;
  label: string;
  groupLabel: string;
  description: string;
  icon: LucideIcon;
  badgeClass: string;
}

export const VACATION_STATUS_META: Record<VacationStatus, VacationStatusMeta> = {
  active: {
    status: 'active',
    label: 'Active',
    groupLabel: 'Active Trips',
    description: 'Confirmed and upcoming trip',
    icon: CalendarCheck,
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700',
  },
  planning: {
    status: 'planning',
    label: 'Planning',
    groupLabel: 'Planning',
    description: 'Potential trip still in planning',
    icon: CalendarClock,
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700',
  },
  archived: {
    status: 'archived',
    label: 'Archived',
    groupLabel: 'Past / Archived',
    description: 'Past trip kept for reference',
    icon: Archive,
    badgeClass:
      'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-500',
  },
};

export function getVacationStatus(vacation: Vacation | null | undefined): VacationStatus {
  return vacation?.status ?? 'active';
}

export function isArchivedVacation(vacation: Vacation | null | undefined): boolean {
  return getVacationStatus(vacation) === 'archived';
}

export function getVacationYear(startDate: string): string | null {
  const match = startDate.match(/^(\d{4})-/);
  return match ? match[1] : null;
}
