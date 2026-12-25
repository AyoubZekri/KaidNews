import { Clock3, CheckCircle2, XCircle } from 'lucide-react';

export { fail } from '../Feedback/feedbackModel';

/** A request: pending, approved or rejected; one recorded by a manager: unjustified, or approved (justified) */
export type AbsenceStatus = 'pending' | 'approved' | 'rejected' | 'unjustified';

/** «الغيابات»: one request, as AbsenceController::present gives it */
export interface Absence {
  id: number;
  /** Asked by the signed-in user */
  mine: boolean;
  user: { id: number; name: string; photo?: string | null; position?: string | null } | null;
  /** As its member wrote it */
  reason: string;
  start_date: string;
  end_date: string;
  days: number;
  attachment: string | null;
  status: AbsenceStatus;
  /** Recorded by a manager (not asked for) */
  recorded?: boolean;
  recorded_by?: string | null;
  recorded_by_me?: boolean;
  decided_by: string | null;
  decided_at: string | null;
  reject_reason: string | null;
  created_at: string;
  /** Until when it may still be edited or deleted (ms): ten minutes after it was sent; null: always (a leader) */
  editable_until?: number | null;
}

export const STATUSES: { value: AbsenceStatus; label: string; icon: typeof Clock3 }[] = [
  { value: 'pending', label: 'قيد الانتظار', icon: Clock3 },
  { value: 'approved', label: 'مقبول', icon: CheckCircle2 },
  { value: 'rejected', label: 'مرفوض', icon: XCircle },
  { value: 'unjustified', label: 'غير مبرر', icon: XCircle },
];
export const STATUS_LABEL = Object.fromEntries(STATUSES.map(s => [s.value, s.label])) as Record<AbsenceStatus, string>;

const pad = (n: number) => String(n).padStart(2, '0');
/** A day as the API takes it (yyyy-mm-dd), in local time */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => isoDay(new Date());
export const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return isoDay(d); };

/** 2026-12-22 → 2026/12/22 */
export const dayText = (s: string) => s.replace(/-/g, '/');

/** «2026/12/22» or «من 2026/12/22 إلى 2026/12/24» */
export const periodText = (a: Pick<Absence, 'start_date' | 'end_date'>) => (a.start_date === a.end_date
  ? dayText(a.start_date)
  : `من ${dayText(a.start_date)} إلى ${dayText(a.end_date)}`);

/** «يوم», «يومان», «3 أيام», «12 يوماً» */
export const daysCount = (n: number) => (n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يوماً`);

/** Its state as said: a recorded one accepted is «مبرر» */
export const stateLabel = (a: Pick<Absence, 'status' | 'recorded'>) => (a.recorded && a.status === 'approved' ? 'مبرر' : STATUS_LABEL[a.status]);
