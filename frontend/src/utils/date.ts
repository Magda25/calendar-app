import { format } from 'date-fns';
import { Event } from '../types/Event';

export function formatDateRange(startIso?: string | null, endIso?: string | null): string {
  if (!startIso || !endIso) return 'No date';

  const start = new Date(startIso);
  const end = new Date(endIso);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'Invalid date';

  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate()
  ) {
    return `${format(start, 'dd.MM.yyyy')} ${format(start, 'HH:mm')} — ${format(end, 'HH:mm')}`;
  }

  return `${format(start, 'dd.MM.yyyy HH:mm')} — ${format(end, 'dd.MM.yyyy HH:mm')}`;
}

export function toLocalInputValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return format(d, "yyyy-MM-dd'T'HH:mm");
}

export function toCalendarEvent(e: Event) {
  return {
    ...e,
    startTime: new Date(e.startTime),
    endTime: new Date(e.endTime),
  };
}

export function fromCalendarEvent(
  e: { startTime: Date; endTime: Date } & Omit<Event, 'startTime' | 'endTime'>
): Event {
  return {
    ...e,
    startTime: e.startTime.toISOString(),
    endTime: e.endTime.toISOString(),
  };
}
