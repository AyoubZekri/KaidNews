import { STATUS_META, OVERDUE_META } from '../Tasks/taskUtils';
import {
  Camera, Scissors, Send, Mic, MessageCircle, BookOpen, CalendarCheck, GraduationCap, PenLine, AudioLines, Newspaper, Users, Megaphone,
  PackageCheck, ClipboardList, ClipboardCheck, Hourglass, type LucideIcon,
} from 'lucide-react';

/** The activity types of «الشبكة البرامجية»: each its colour and icon (never the colour alone) */
/** As the presentation's program and its notes; other: no type (activities named by their title only) */
export type ActivityType = 'other' | 'shoot' | 'edit' | 'publish' | 'host' | 'reply' | 'prep' | 'training' | 'writing' | 'record'
  | 'coverage' | 'guest' | 'promo' | 'gear' | 'briefing' | 'debriefing' | 'makeup';

export const TYPE_META: Record<ActivityType, { label: string; icon: LucideIcon; tone: string }> = {
  other: { label: 'نشاط', icon: CalendarCheck, tone: 'red' },
  shoot: { label: 'تصوير', icon: Camera, tone: 'coral' },
  edit: { label: 'مونتاج', icon: Scissors, tone: 'purple' },
  publish: { label: 'نشر', icon: Send, tone: 'blue' },
  host: { label: 'تقديم', icon: Mic, tone: 'amber' },
  reply: { label: 'رد على الرسائل', icon: MessageCircle, tone: 'teal' },
  prep: { label: 'تحضير', icon: BookOpen, tone: 'gray' },
  training: { label: 'تدريب', icon: GraduationCap, tone: 'green' },
  writing: { label: 'معالجة وتحرير', icon: PenLine, tone: 'cyan' },
  record: { label: 'تسجيل', icon: AudioLines, tone: 'pink' },
  coverage: { label: 'تغطية', icon: Newspaper, tone: 'coral' },
  guest: { label: 'استضافة', icon: Users, tone: 'amber' },
  promo: { label: 'فيديو إعلاني', icon: Megaphone, tone: 'pink' },
  gear: { label: 'متابعة العتاد', icon: PackageCheck, tone: 'gray' },
  briefing: { label: 'Briefing', icon: ClipboardList, tone: 'blue' },
  debriefing: { label: 'Debriefing', icon: ClipboardCheck, tone: 'purple' },
  makeup: { label: 'وقت بديل', icon: Hourglass, tone: 'green' },
};
/** An activity's type (one this version does not know: as no type) */
export const typeMeta = (type: ActivityType) => TYPE_META[type] || TYPE_META.other;
/** The task's nature, from the activity's type: a coverage goes out, the replies are contacts, the rest is done inside */
export const natureOf = (type: ActivityType): 'internal' | 'external' | 'call' => (type === 'coverage' ? 'external' : type === 'reply' ? 'call' : 'internal');
/** The types to choose from */
export const TYPES = (Object.keys(TYPE_META) as ActivityType[]).filter(t => t !== 'other');

export interface Slot { id: number; label: string; start_time: string; end_time: string }
export interface Member { id: number; name: string; position: string | null; photo: string | null }
export interface Entry {
  id: number; date: string; user_id: number; slot_id: number; span: number;
  type: ActivityType; title: string | null; task_id: number | null; task_status: string | null;
  /** Its task was deleted from the home page (the activity stays) */
  task_deleted?: boolean;
  /** Its task: the alert (minutes from its start, negative = before) and its nature */
  alert_offset?: number; nature?: 'internal' | 'external' | 'call';
  /** A leader: moved, edited or deleted until then only (ms); null: no limit */
  editable_until?: number | null;
}
export interface Week {
  from: string; to: string; today: string; all: boolean;
  slots: Slot[]; members: Member[]; entries: Entry[];
  /** The cancelled activities, in the tray at the bottom (the team's page) */
  parked?: Parked[];
  /** A template's model week: the template */
  template?: { id: number; name: string; color: string } | null;
  /** The seasons of these days (a template applied then), each with its template's slots */
  seasons?: Season[];
}
/** A template of the program (Ramadan, summer…): a model week of its own slots and activities */
export interface Template { id: number; name: string; color: string; entries: number; slots: number }
/** A template applied from one day to another */
export interface Season { id: number; template_id: number; name: string; color: string; from: string; to: string; slots: Slot[] }
/** The templates' model week: from Saturday 2000-01-01 to the Friday after */
export const MODEL_WEEK = '2000-01-01';
/** The templates' colors (a season's badge, a template's dot) */
export const TEMPLATE_COLORS: Record<string, string> = {
  green: '#16a34a', amber: '#d97706', blue: '#2563eb', teal: '#0d9488', red: '#dc2626', purple: '#7c3aed', gray: '#6b7280',
};
/** A cancelled activity in the tray: for the week («week», back that day only) or for good («all», back every week) */
export interface Parked {
  id: number; user_id: number | null; user_name: string | null; slot_id: number | null; span: number;
  type: ActivityType; title: string | null; alert_offset: number; nature: 'internal' | 'external' | 'call';
  scope: 'week' | 'all'; from_date: string; until_date: string | null;
}

/** The week from Saturday, as the presentation's day buttons */
export const WEEK_DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

/** Dates as «YYYY-MM-DD», counted in UTC (no time zone shift) */
export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** «1/12» */
export const shortDate = (iso: string) => { const [, m, d] = iso.split('-'); return `${Number(d)}/${Number(m)}`; };
export const dayName = (iso: string, from: string) => WEEK_DAYS[Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000)] || '';

/** An activity's place: its first slot's index and its time (start of the first slot → end of the last) */
export const placeOf = (e: Pick<Entry, 'slot_id' | 'span'>, slots: Slot[]) => {
  const start = Math.max(0, slots.findIndex(s => s.id === e.slot_id));
  const end = Math.min(slots.length - 1, start + Math.max(1, e.span) - 1);
  return { start, end, from: slots[start]?.start_time || '', to: slots[end]?.end_time || '' };
};

/** A member's activities (or coverages) in lanes: two at the same time sit one under the other */
export const lanesOf = <T extends Pick<Entry, 'slot_id' | 'span'>>(entries: T[], slots: Slot[]) => {
  const lanes: { end: number }[][] = [];
  const placed = entries
    .map(e => ({ e, ...placeOf(e, slots) }))
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .map(p => {
      let lane = lanes.findIndex(l => l.every(x => x.end < p.start));
      if (lane === -1) { lanes.push([]); lane = lanes.length - 1; }
      lanes[lane].push({ end: p.end });
      return { ...p, lane };
    });
  return { placed, count: Math.max(1, lanes.length) };
};

/** «HH:MM» → minutes of the day */
export const minutes = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };

export const STATUS_WORDS: Record<string, string> = { new: 'جديدة', in_progress: 'قيد الإنجاز', on_hold: 'معلقة', done: 'منجزة', cancelled: 'ملغاة' };

/**
 * An activity's icon: done or late (its end passed, not finished) from its task on the home page; otherwise the
 * activity's own icon.
 */
export const taskStateOf = (e: Entry, slots: Slot[], now = new Date()) => {
  const st = e.task_status;
  if (st === 'done') return { key: 'done', label: STATUS_META.done.label, icon: STATUS_META.done.icon };
  const open = st === 'new' || st === 'in_progress' || st === 'on_hold';
  const end = new Date(`${e.date}T${placeOf(e, slots).to || '23:59'}:00`);
  if (open && end.getTime() < now.getTime()) return { key: 'overdue', label: OVERDUE_META.label, icon: OVERDUE_META.icon };
  const meta = typeMeta(e.type);
  return { key: 'none', label: meta.label, icon: meta.icon };
};

/**
 * The month's week a day is in: from the month's 1st, its days shared evenly by four weeks (31 days: 8, 8, 8, 7;
 * 30: 8, 8, 7, 7; 28: 7 each). It can run over two of the server's weeks (Saturday to Friday).
 */
export const monthWeekOf = (day: string): { from: string; to: string } => {
  const [y, m, d] = day.split('-').map(Number);
  const end = new Date(y, m, 0).getDate();
  const starts = [0, 1, 2, 3].map(i => i * Math.floor(end / 4) + Math.min(i, end % 4) + 1);
  const n = starts.filter(st => st <= d).length;
  const last = n === 4 ? end : starts[n] - 1;
  const iso = (x: number) => `${y}-${String(m).padStart(2, '0')}-${String(x).padStart(2, '0')}`;
  return { from: iso(starts[n - 1]), to: iso(last) };
};
