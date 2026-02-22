import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { isEqual, isAfter } from 'date-fns';
import { GlobalErrorItem } from '@/pages/Calendar/components/AppointmentDialog/types';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const uniqueBy = <T, K>(items: T[], getKey: (item: T) => K): T[] => {
  const seen = new Set<K>();
  const result: T[] = [];

  for (const item of items) {
    const key = getKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
};

export const uniqueByMessage = (items: GlobalErrorItem[]): GlobalErrorItem[] =>
  uniqueBy(items, (e) => `${e.tab}::${e.message}`);

// Helper function to check if date is not before min date

export const isNotBeforeMinDate = (date: Date, minDate?: Date): boolean => {
  // Normalize both dates to start of day (midnight) for accurate comparison
  const normalizedDate = new Date(date);
  normalizedDate.setHours(0, 0, 0, 0);

  // If no minDate provided, only allow today or future dates
  if (!minDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return isEqual(normalizedDate, today) || isAfter(normalizedDate, today);
  }

  // Compare with minDate when provided
  const normalizedMinDate = new Date(minDate);
  normalizedMinDate.setHours(0, 0, 0, 0);

  return (
    isEqual(normalizedDate, normalizedMinDate) ||
    isAfter(normalizedDate, normalizedMinDate)
  );
};
