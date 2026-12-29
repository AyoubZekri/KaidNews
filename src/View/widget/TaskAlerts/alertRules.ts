import { parseDate } from '../../shared/dates';
import { dueText as taskDueText, isOpen as taskOpen, STATUS_META as TASK_STATUS, type EventType, type Task } from '../../Screen/Tasks/taskUtils';

/**
 * The app's alerts (OEO's rules), worked out from the tasks: mine (given to me), and the ones I follow (with the
 * tasks' permission). The server sends the same ones to the Android app (app/Services/Alerts/AlertRules.php).
 */
export type TaskAlertKind = 'task_new' | 'task_alert' | 'task_due' | 'task_late' | 'task_msg'
  | 'mgr_task_alert' | 'mgr_task_due' | 'mgr_task_urgent' | 'mgr_task_late' | 'mgr_task_msg';
export type AlertKind = TaskAlertKind | 'equipment_back' | 'absence_new' | 'absence_yes' | 'absence_no' | 'honor_meeting';

export interface AppAlert {
  /** Changes when the reason or the deadline changes, so a new alert reopens a minimized stack */
  key: string;
  kind: AlertKind;
  /** What it is about, in bold: the action's reason, the session's category… */
  heading: string;
  title: string;
  detail: string;
  tone: 'red' | 'amber' | 'blue' | 'violet';
  /** Where a click leads (a disciplinary action: in the member's personal space, or in the management space) */
  /** Where a click leads: the task, on the home page; the loan's details, on the operations' page; the absences' page; the honours register */
  target: { type: 'task' | 'equipment' | 'absence' | 'honor'; id: number; space: 'personal' | 'management' };
  /** Something that happened (created, decided, replied): opening it marks it seen. Otherwise it stays while its reason holds */
  event?: boolean;
  /** A conversation's message: on phones a notice at the top with the sound, never a line in the alerts' list */
  chat?: boolean;
}

const snippet = (text: string | null, max = 70) => {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
};

/** A task's deadline is "near" in its last 3 hours */
const TASK_DUE_SOON_MS = 3 * 3600 * 1000;

/** An event's appointment task, once its alert came: «اقتراب …» before the event's day, «حان موعد …» on it */
const APPOINTMENT_TEXT: Record<EventType, { near: string; now: string }> = {
  birthday: { near: 'اقتراب عيد ميلاد', now: 'اليوم عيد ميلاد' },
};

/** An appointment's task whose alert came: what it says, and whether it is the event's day (its deadline's day) */
const appointmentAlert = (t: Task, now: number) => {
  const due = parseDate(t.due_at);
  const today = new Date(now);
  const onTheDay = Boolean(due && due.toDateString() === today.toDateString());
  const text = t.coverage ? { near: 'اقترب موعد تغطية', now: 'حان موعد تغطية' }
    : t.appointment ? { near: 'اقترب موعد', now: 'اليوم موعد' }
    : t.source === 'once' ? { near: 'اقتراب البرنامج', now: 'اليوم البرنامج' }
    : t.source === 'single' ? { near: 'اقتراب موعد', now: 'اليوم موعد' }
    : t.source && t.source !== 'periodic' ? APPOINTMENT_TEXT[t.source] : null;
  return { onTheDay, title: text ? (onTheDay ? text.now : text.near) : 'حان موعد مهمة' };
};
/** A coverage's appointment says «تغطية» where a task says «مهمة» */
const say = (t: Task, task: string, coverage: string) => (t.coverage ? coverage : task);

/**
 * Personal space: the tasks given to me. One alert for its time (late, deadline near, its alert time reached,
 * or new: not opened yet), and one for what was written in its conversation (a message, a status change).
 */
export const myTaskAlerts = (tasks: Task[], now = Date.now()): AppAlert[] => tasks.flatMap(t => {
  const out: AppAlert[] = [];
  const target = { type: 'task' as const, id: t.id, space: 'personal' as const };
  const urgent = t.kind === 'urgent';
  if (taskOpen(t)) {
    const due = parseDate(t.due_at)?.getTime() ?? null;
    const alertAt = parseDate(t.alert_at)?.getTime() ?? null;
    const when = t.due_at ? `آخر أجل: ${t.due_at.replace(/-/g, '/')}` : 'بدون أجل';
    if (due !== null && due < now) {
      out.push({ key: `task:late:${t.id}:${t.due_at}`, kind: 'task_late', heading: t.title, title: t.appointment ? 'فات الموعد' : say(t, 'تأخرت مهمة', 'تأخر موعد تغطية'), detail: taskDueText(t), tone: 'red', target });
    } else if (!t.seen) {
      out.push({
        key: `task:new:${t.id}`, kind: 'task_new', heading: t.title,
        title: t.coverage ? 'تغطية جديدة أُسندت إليك' : urgent ? 'مهمة عاجلة أُسندت إليك' : 'مهمة جديدة أُسندت إليك',
        detail: `${t.created_by ? `من ${t.created_by} · ` : ''}${t.event_label || when}`, tone: urgent ? 'red' : 'blue', target,
      });
    } else if (!t.appointment && due !== null && due - now <= TASK_DUE_SOON_MS) {
      // A voice appointment: its own reminders instead (24 hours and one hour before)
      out.push({ key: `task:due:${t.id}:${t.due_at}`, kind: 'task_due', heading: t.title, title: say(t, 'اقترب آخر أجل مهمة', 'اقترب موعد تغطية'), detail: taskDueText(t), tone: 'amber', target });
    } else if (alertAt !== null && alertAt <= now) {
      const { onTheDay, title } = appointmentAlert(t, now);
      out.push({
        key: `task:alert:${t.id}:${t.alert_at}:${onTheDay ? 'day' : 'near'}`, kind: 'task_alert', heading: t.title, title,
        detail: t.event_label ? `${t.event_label} · ${when}` : when, tone: onTheDay ? 'red' : 'violet', target,
      });
    }
  }
  const last = t.last_message;
  if (t.unread > 0 && last) {
    out.push({
      key: `task:msg:${t.id}:${last.at}`, kind: 'task_msg', heading: t.title,
      title: last.status ? `${say(t, 'تحولت مهمتك', 'تحولت تغطيتك')} إلى «${TASK_STATUS[last.status].label}»` : t.unread > 1 ? `${t.unread} رسائل جديدة حول ${say(t, 'مهمة', 'تغطية')}` : `رسالة جديدة حول ${say(t, 'مهمة', 'تغطية')}`,
      detail: last.body ? `${last.by ? `${last.by}: ` : ''}${snippet(last.body)}` : last.by || '',
      tone: last.status === 'cancelled' || last.status === 'on_hold' ? 'amber' : 'blue', target, event: true, chat: !last.status,
    });
  }
  return out;
});

/**
 * Management (the tasks given to others, and the automatic ones given to no one yet), while a task is open: its
 * appointment's alert came («اقتراب موعد المباراة», then «حان موعد المباراة» on its day), an urgent one its member has
 * not opened, its deadline near, late (stays until it is finished); and a message from the member it is given to.
 */
export const managerTaskAlerts = (tasks: Task[], me: string | number | undefined, now = Date.now()): AppAlert[] => tasks
  // The tasks given to me are already in my own alerts
  // Mine (one of its members): not the management's alert
  .filter(t => String(t.assignee?.id ?? '') !== String(me ?? '') && !(t.assignees || []).some(u => String(u.id) === String(me ?? '')))
  .flatMap(t => {
    const out: AppAlert[] = [];
    const target = { type: 'task' as const, id: t.id, space: 'management' as const };
    const who = t.assignee?.name || 'المكلّف';
    const due = parseDate(t.due_at)?.getTime() ?? null;
    const alertAt = parseDate(t.alert_at)?.getTime() ?? null;
    const given = t.assignee ? who : 'بلا مكلّف';
    if (taskOpen(t)) {
      if (due !== null && due < now) {
        out.push({ key: `mtask:late:${t.id}:${t.due_at}`, kind: 'mgr_task_late', heading: t.title, title: t.appointment ? 'فات الموعد' : say(t, 'مهمة متأخرة', 'تأخر موعد تغطية'), detail: `${given} · ${taskDueText(t)}`, tone: 'red', target });
      } else if ((t.kind === 'scheduled' || t.appointment) && alertAt !== null && alertAt <= now) {
        const { onTheDay, title } = appointmentAlert(t, now);
        out.push({
          key: `mtask:alert:${t.id}:${t.alert_at}:${onTheDay ? 'day' : 'near'}`, kind: 'mgr_task_alert', heading: t.title, title,
          detail: `${t.event_label ? `${t.event_label} · ` : ''}${given}`, tone: onTheDay ? 'red' : 'violet', target,
        });
      } else if (!t.appointment && due !== null && due - now <= TASK_DUE_SOON_MS) {
        out.push({ key: `mtask:due:${t.id}:${t.due_at}`, kind: 'mgr_task_due', heading: t.title, title: say(t, 'اقترب آخر أجل مهمة', 'اقترب موعد تغطية'), detail: `${given} · ${taskDueText(t)}`, tone: 'amber', target });
      }
      if (t.kind === 'urgent' && t.assignee && !t.seen) {
        out.push({ key: `mtask:urgent:${t.id}`, kind: 'mgr_task_urgent', heading: t.title, title: 'مهمة عاجلة لم يفتحها المكلّف بعد', detail: who, tone: 'red', target });
      }
    }
    if (t.unread > 0 && t.last_message) {
      out.push({
        key: `mtask:msg:${t.id}:${t.last_message.at}`, kind: 'mgr_task_msg', heading: t.title,
        title: t.unread > 1 ? `${t.unread} رسائل من المكلّف` : 'رسالة من المكلّف',
        detail: `${who}: ${snippet(t.last_message.body || '')}`, tone: 'blue', target, event: true, chat: true,
      });
    }
    return out;
  });

/** Equipment lent outside and still out, with its return day (GET /equipment-operations/due) */
export interface DueLoan { id: number; external_name: string; due_back: string; items: string }

/** A day's alert comes in the morning, not at midnight */
const DAY_HOUR = 8;

/** Its return day came: told once, then it stays until all is back */
export const equipmentAlerts = (loans: DueLoan[], now = Date.now()): AppAlert[] => loans.flatMap(l => {
  const [y, m, d] = l.due_back.split('-').map(Number);
  if (now < new Date(y, m - 1, d, DAY_HOUR).getTime()) return [];
  return [{
    key: `equip:back:${l.id}:${l.due_back}`, kind: 'equipment_back' as const, heading: l.external_name, title: 'حان إرجاع عتاد',
    detail: [snippet(l.items), l.due_back.replace(/-/g, '/')].filter(Boolean).join(' · '), tone: 'red' as const,
    target: { type: 'equipment' as const, id: l.id, space: 'management' as const },
  }];
});

/** The absence requests waiting (for who answers), and the answers to one's own (GET /absences/alerts) */
export interface AbsenceLine { id: number; name: string; reason: string; days: string }
export interface AbsenceNews { requests: AbsenceLine[]; answers: (AbsenceLine & { status: 'approved' | 'rejected'; at: number })[] }

/** A request stays until it is answered; an answer until it is opened */
export const absenceAlerts = ({ requests, answers }: AbsenceNews): AppAlert[] => [
  ...requests.map(a => ({
    key: `absence:new:${a.id}`, kind: 'absence_new' as const, heading: a.name, title: 'طلب غياب جديد',
    detail: `${a.days} · ${snippet(a.reason)}`, tone: 'amber' as const, target: { type: 'absence' as const, id: a.id, space: 'management' as const },
  })),
  ...answers.map(a => ({
    key: `absence:answer:${a.id}:${a.at}`, kind: a.status === 'approved' ? 'absence_yes' as const : 'absence_no' as const, heading: a.days,
    title: a.status === 'approved' ? 'تم قبول طلب غيابك' : 'تم رفض طلب غيابك', detail: snippet(a.reason),
    tone: a.status === 'approved' ? 'blue' as const : 'red' as const, event: true, target: { type: 'absence' as const, id: a.id, space: 'personal' as const },
  })),
];

/** A meeting as the honours register's reminder reads it */
export interface HonorMeeting { id: number; topic: string; date: string; time: string }

/** «سجلّ الوفاء والتحفيز» at every meeting (for who sees the register): a day before, an hour before, then during it (two hours) */
export const honorMeetingAlerts = (meetings: HonorMeeting[], now = Date.now()): AppAlert[] => meetings.flatMap(m => {
  const [y, mo, d] = (m.date || '').slice(0, 10).split('-').map(Number);
  const [h, mi] = (m.time || '').split(':').map(Number);
  const start = new Date(y, mo - 1, d, h, mi).getTime();
  if (Number.isNaN(start) || start - now > 24 * 3600 * 1000 || now - start >= 2 * 3600 * 1000) return [];
  const stage = start <= now ? 'live' : start - now <= 3600 * 1000 ? 'hour' : 'day';
  const say = { live: 'الاجتماع جارٍ الآن', hour: 'اجتماع خلال ساعة', day: 'اجتماع قريب' }[stage];
  return [{
    key: `honor:${stage}:${m.id}:${m.date}:${m.time}`, kind: 'honor_meeting' as const, heading: m.topic, title: `سجلّ الوفاء والتحفيز: ${say}`,
    detail: `${m.date.slice(0, 10).replace(/-/g, '/')} ${m.time.slice(0, 5)} · ${stage === 'live' ? 'سجّل التكريمات' : 'حضّر التكريمات'}`,
    tone: stage === 'day' ? 'amber' as const : 'red' as const, target: { type: 'honor' as const, id: m.id, space: 'management' as const },
  }];
});
