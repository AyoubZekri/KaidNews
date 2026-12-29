import client from '../../../core/api/client';

export { apiError } from '../Payments/finance/financeUtils';

export interface MeetingMember { id: number; name: string; photo?: string | null; position?: string | null }

/** «الاجتماعات»: one meeting, as MeetingController::present gives it */
export interface Meeting {
  id: number;
  topic: string;
  /** 2026-12-30 */
  date: string;
  /** 09:30 */
  time: string;
  members: MeetingMember[];
  /** Anyone but a leader: edited or deleted until then only (ms); null: no limit */
  editable_until?: number | null;
}

export type MeetingDraft = { id?: number; topic: string; date: string; time: string; member_ids: number[] };

export const meetingApi = {
  list: async (): Promise<{ data: Meeting[]; members: { id: number; name: string }[] }> => (await client.get('/meetings')).data,
  save: async (m: MeetingDraft): Promise<Meeting> => (await client.post(m.id ? '/meetings/update' : '/meetings/create', m)).data.data,
  /** Several at once; the ones deleted (those past their ten minutes stay) */
  remove: async (ids: number[]): Promise<number[]> => (await client.post('/meetings/delete', { ids })).data.ids,
};

export type MeetingFilter = 'all' | 'coming' | 'past';
export const FILTERS: { value: MeetingFilter; label: string }[] = [
  { value: 'all', label: 'الكل' },
  { value: 'coming', label: 'القادمة' },
  { value: 'past', label: 'السابقة' },
];

const startOf = (m: Meeting) => {
  const [y, mo, d] = m.date.split('-').map(Number);
  const [h, mi] = m.time.split(':').map(Number);
  return new Date(y, mo - 1, d, h, mi).getTime();
};
const isPast = (m: Meeting, now: number) => startOf(m) < now;

/** The next one first, then the ones held (the latest first); searched by topic or member */
export const filterMeetings = (list: Meeting[], query: string, filter: MeetingFilter, now: number) => {
  const q = query.trim().toLowerCase();
  return list
    .filter(m => (filter === 'all' || (filter === 'past') === isPast(m, now))
      && (!q || m.topic.toLowerCase().includes(q) || m.members.some(u => u.name.toLowerCase().includes(q))))
    .sort((a, b) => {
      const [pa, pb] = [isPast(a, now), isPast(b, now)];
      if (pa !== pb) return pa ? 1 : -1;
      return pa ? startOf(b) - startOf(a) : startOf(a) - startOf(b);
    });
};

/** «الأربعاء 2026/12/30» */
export const dayText = (m: Meeting) => `${new Date(startOf(m)).toLocaleDateString('ar', { weekday: 'long' })} ${m.date.replace(/-/g, '/')}`;

/** «اليوم», «غداً», «انتهى», else nothing */
export const whenBadge = (m: Meeting, now: number): { label: string; tone: string } | null => {
  if (isPast(m, now)) return { label: 'انتهى', tone: 'grey' };
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  if (startOf(m) < midnight.getTime()) return { label: 'اليوم', tone: 'red' };
  midnight.setDate(midnight.getDate() + 1);
  return startOf(m) < midnight.getTime() ? { label: 'غداً', tone: 'orange' } : null;
};
