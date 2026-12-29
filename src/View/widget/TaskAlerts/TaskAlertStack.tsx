import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlarmClock, Hourglass, ChevronLeft, ChevronDown, Bell, X, ClipboardList, BellRing, MessagesSquare, Zap, PackageCheck, CalendarOff, CalendarCheck, CalendarX, Award } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { useCan } from '../../../core/functions/useCan';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { NAVIGATE_EVENT } from '../../../core/functions/router';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { useAuth } from '../../../core/context/AuthContext';
import { MobileSheet } from '../../Mobile/widgets/MobileSheet';
import type { Task } from '../../Screen/Tasks/taskUtils';
import { alertsBell, useAlertsBell } from './alertsBell';
import { SwipeAway } from './SwipeAway';
import { myTaskAlerts, managerTaskAlerts, equipmentAlerts, absenceAlerts, honorMeetingAlerts, type AbsenceNews, type HonorMeeting, type DueLoan, type AlertKind, type AppAlert } from './alertRules';
import { playAlertSound } from '../../../core/functions/alertSound';
import './TaskAlerts.css';

const ICONS: Record<AlertKind, typeof Bell> = {
  task_new: ClipboardList,
  task_alert: BellRing,
  task_due: Hourglass,
  task_late: AlarmClock,
  task_msg: MessagesSquare,
  mgr_task_alert: BellRing,
  mgr_task_due: Hourglass,
  mgr_task_urgent: Zap,
  mgr_task_late: AlarmClock,
  mgr_task_msg: MessagesSquare,
  equipment_back: PackageCheck,
  absence_new: CalendarOff,
  absence_yes: CalendarCheck,
  absence_no: CalendarX,
  honor_meeting: Award,
};

/**
 * Live without a page refresh, light on the server (OEO's):
 * - the server is asked a tiny "has anything changed?" (a number read from a file): every 15 seconds while the user
 *   works, every minute after 3 minutes without a touch, never while the page is hidden;
 *   when it fails, it waits longer each time (30 s, 1 min, 2 min) instead of insisting;
 * - the alerts reload only when the answer changes; a save made in this window, or coming back to the page, asks
 *   at once;
 * - a full reload anyway every 15 minutes (FETCH_MS), and the times are recomputed every half minute (deadlines pass).
 */
const VERSION_MS = 15 * 1000;
const IDLE_VERSION_MS = 60 * 1000;
const IDLE_AFTER_MS = 3 * 60 * 1000;
const MAX_BACKOFF_MS = 2 * 60 * 1000;
const FETCH_MS = 15 * 60 * 1000;
const TICK_MS = 30 * 1000;
/** A save is followed by a short wait, so several saves in a row reload once */
const AFTER_SAVE_MS = 700;
const MINIMIZED_KEY = 'taskAlertsMinimized';
/** Alerts closed by the user (their keys): an alert comes back only for a new reason or a new deadline */
const DISMISSED_KEY = 'taskAlertsDismissed';
/** Phones: the alerts already dropped in from the top (each is shown once) */
const ANNOUNCED_KEY = 'taskAlertsAnnounced';
/** The alerts already heard (each new one rings once, on a computer and in a phone's browser) */
const HEARD_KEY = 'taskAlertsHeard';
/** Phones: how long a new alert stays at the top before it goes */
const TOAST_MS = 4500;
/** The Android app: its new alerts come as Firebase notifications (no toast) */
const IN_APP = Capacitor.isNativePlatform();

const readDismissed = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(DISMISSED_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

/**
 * The signed-in user's alerts (OEO's), on every page: the tasks given to them (new, its alert time came, deadline
 * near, late, a message or a status change), and — with the tasks' permission — the ones they follow; with the
 * equipment operations' permission, what was lent outside and whose return day came; the absence requests waiting (for
 * who answers them), and the answer to one's own.
 * Computer: a stack at the side of the screen, folded into a small bell. Phone: behind the app bar's bell, each new
 * one dropping in from the top for a few seconds (the Android app: a Firebase notification instead); a conversation's
 * message is only that notice, with the sound, never in the bell's list.
 */
export const TaskAlerts: React.FC = () => {
  const canDo = useCan();
  // Tasks: everyone gets the ones given to them; who follows the tasks gets the late ones and the members' messages
  const managesTasks = canDo('tasks');
  const seesLoans = canDo('equipmentOperations');
  // The honours register's reminder at each meeting: who sees the register
  const seesHonors = canDo('honors');
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loans, setLoans] = useState<DueLoan[]>([]);
  const [absences, setAbsences] = useState<AbsenceNews>({ requests: [], answers: [] });
  const [meetings, setMeetings] = useState<HonorMeeting[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [expanded, setExpanded] = useState(false);
  // Keys seen when the stack was folded: it stays folded until an alert not in this list appears
  const [minimized, setMinimized] = useState<string[] | null>(() => {
    try { return JSON.parse(sessionStorage.getItem(MINIMIZED_KEY) || 'null'); } catch { return null; }
  });

  // One load at a time (one that hangs on a slow server stops blocking after 30 seconds)
  const loadingRef = useRef(0);
  const load = useCallback(async () => {
    if (document.visibilityState === 'hidden' || Date.now() - loadingRef.current < 30000) return;
    const started = Date.now();
    loadingRef.current = started;
    // Alerts are a help: a failed refresh keeps the last ones
    const [mine, every, out, away, met] = await Promise.all([
      client.get('/tasks/mine').then(r => r.data?.data as Task[]).catch(() => null),
      managesTasks ? client.get('/tasks').then(r => r.data?.data as Task[]).catch(() => null) : Promise.resolve([] as Task[]),
      seesLoans ? client.get('/equipment-operations/due').then(r => r.data?.data as DueLoan[]).catch(() => null) : Promise.resolve([] as DueLoan[]),
      client.get('/absences/alerts').then(r => r.data?.data as AbsenceNews).catch(() => null),
      seesHonors ? client.get('/meetings').then(r => r.data?.data as HonorMeeting[]).catch(() => null) : Promise.resolve([] as HonorMeeting[]),
    ]);
    if (loadingRef.current === started) loadingRef.current = 0;
    if (Array.isArray(mine)) setMyTasks(mine);
    if (Array.isArray(every)) setAllTasks(every);
    if (Array.isArray(out)) setLoans(out);
    if (Array.isArray(away?.requests) && Array.isArray(away.answers)) setAbsences(away);
    if (Array.isArray(met)) setMeetings(met);
    setNow(Date.now());
  }, [managesTasks, seesLoans, seesHonors]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first load of the alerts
    load();
    const fetchTimer = window.setInterval(load, FETCH_MS);
    const tick = window.setInterval(() => setNow(Date.now()), TICK_MS);

    // Something changed on the server (by anyone): reload
    let version: string | null = null;
    let failures = 0;
    let lastTouch = Date.now();
    let timer: number | undefined;
    const delay = () => (failures > 0
      ? Math.min(MAX_BACKOFF_MS, VERSION_MS * 2 ** failures)
      : Date.now() - lastTouch > IDLE_AFTER_MS ? IDLE_VERSION_MS : VERSION_MS);
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(check, delay());
    };
    async function check() {
      window.clearTimeout(timer);
      // Hidden: no question until the page is shown again
      if (document.visibilityState === 'hidden') return;
      try {
        const next = (await client.get('/alerts/version')).data?.version ?? null;
        failures = 0;
        if (version !== null && next !== version) load();
        version = next;
      } catch {
        failures += 1;
      }
      schedule();
    }
    check();

    // Saved in this window: ask at once (after the save's own follow-up requests)
    let saveTimer: number | undefined;
    const onSaved = () => {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => { check(); setNow(Date.now()); }, AFTER_SAVE_MS);
    };
    window.addEventListener(DATA_CHANGED, onSaved);
    // Back on the page (window focused, or tab shown again): ask at once
    const onFocus = () => { check(); setNow(Date.now()); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    // Working again after a pause: back to the short wait at once
    const onTouch = () => {
      const wasIdle = Date.now() - lastTouch > IDLE_AFTER_MS;
      lastTouch = Date.now();
      if (wasIdle && failures === 0) check();
    };
    window.addEventListener('pointerdown', onTouch, { passive: true });
    window.addEventListener('keydown', onTouch);
    return () => {
      window.clearInterval(fetchTimer);
      window.clearInterval(tick);
      window.clearTimeout(timer);
      window.clearTimeout(saveTimer);
      window.removeEventListener(DATA_CHANGED, onSaved);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      window.removeEventListener('pointerdown', onTouch);
      window.removeEventListener('keydown', onTouch);
    };
  }, [load]);

  const [dismissed, setDismissed] = useState<string[]>(readDismissed);
  const all = useMemo(() => [
    ...myTaskAlerts(myTasks, now),
    ...(managesTasks ? managerTaskAlerts(allTasks, user?.id, now) : []),
    ...(seesLoans ? equipmentAlerts(loans, now) : []),
    ...absenceAlerts(absences),
    ...(seesHonors ? honorMeetingAlerts(meetings, now) : []),
  ], [myTasks, allTasks, loans, absences, meetings, seesHonors, seesLoans, managesTasks, user, now]);
  const alerts = useMemo(() => all.filter(a => !dismissed.includes(a.key)), [all, dismissed]);

  // A new alert: its sound, once (the Android app: the phone's notification rings instead)
  const heardRef = useRef<string[] | null>(null);
  useEffect(() => {
    if (IN_APP) return;
    if (heardRef.current === null) {
      try { heardRef.current = JSON.parse(localStorage.getItem(HEARD_KEY) || '[]'); } catch { heardRef.current = []; }
    }
    const heard = heardRef.current!;
    const fresh = alerts.filter(a => !heard.includes(a.key));
    if (fresh.length === 0) return;
    playAlertSound();
    // Only the keys of alerts that still exist are kept
    const live = new Set(all.map(a => a.key));
    heardRef.current = [...heard.filter(k => live.has(k)), ...fresh.map(a => a.key)];
    try { localStorage.setItem(HEARD_KEY, JSON.stringify(heardRef.current)); } catch { /* only not remembered */ }
  }, [alerts, all]);

  // Phones: the alerts are behind the bell of the app bar (its number, the full list in a sheet);
  // each new alert drops in from the top for a few seconds, then goes (the most urgent, "+N" for the others)
  const bell = useAlertsBell();
  const [announced, setAnnounced] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(ANNOUNCED_KEY) || '[]'); } catch { return []; }
  });
  const [toast, setToast] = useState<{ alert: AppAlert; more: number } | null>(null);

  // The list behind the bell: without the conversations' messages (a notice at the top only)
  const listed = useMemo(() => alerts.filter(a => !a.chat), [alerts]);
  useEffect(() => { alertsBell.setCount(isMobile ? listed.length : 0); }, [isMobile, listed.length]);

  useEffect(() => {
    // The Android app: a new alert comes as a Firebase notification on the phone, not dropped in here
    if (!isMobile || IN_APP || toast || bell.open) return;
    const fresh = alerts.filter(a => !announced.includes(a.key));
    if (fresh.length === 0) return;
    // A message is not in the bell's list: each has its own notice, one after the other
    const message = fresh.find(a => a.chat);
    const told = message ? [message] : fresh;
    // Only the keys of alerts that still exist are kept, so the list does not grow forever
    const live = new Set(all.map(a => a.key));
    const next = [...announced.filter(k => live.has(k)), ...told.map(a => a.key)];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a new alert arrived: announce it once
    setAnnounced(next);
    try { localStorage.setItem(ANNOUNCED_KEY, JSON.stringify(next)); } catch { /* only not remembered */ }
    setToast({ alert: told[0], more: told.length - 1 });
  }, [isMobile, alerts, all, announced, toast, bell.open]);

  // It goes when its animation ends (in, stays, out); the timer is only a fallback (no animation, reduced motion)
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS + 1500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /** Close one alert; the list keeps only keys of alerts that still exist, so it does not grow forever */
  const dismiss = (a: AppAlert) => {
    const live = new Set(all.map(x => x.key));
    const next = [...dismissed.filter(k => live.has(k)), a.key];
    setDismissed(next);
    try { localStorage.setItem(DISMISSED_KEY, JSON.stringify(next)); } catch { /* only not remembered */ }
  };
  const folded = minimized !== null && alerts.every(a => minimized.includes(a.key));

  const fold = (value: string[] | null) => {
    setMinimized(value);
    try {
      if (value) sessionStorage.setItem(MINIMIZED_KEY, JSON.stringify(value));
      else sessionStorage.removeItem(MINIMIZED_KEY);
    } catch { /* only not remembered */ }
  };

  if (alerts.length === 0 && !isMobile) return null;

  /** The home page (its tasks' list), the task's details open there; a loan: the operations' page, its details open; an absence: its page */
  const open = (a: AppAlert) => {
    // Something that happened is seen once opened; a reason that holds (late, near…) stays until it is solved
    if (a.event) dismiss(a);
    window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: a.target.type === 'honor' ? '/honors' : a.target.type === 'absence' ? '/absences' : a.target.type === 'equipment' ? `/equipment-operations?operation=${a.target.id}` : `/?task=${a.target.id}` }));
  };

  /** One alert as a card (the desktop stack and the phone list) */
  const card = (a: AppAlert, onOpen: () => void) => {
    const Icon = ICONS[a.kind];
    return (
      <div
        key={a.key}
        role="button"
        tabIndex={0}
        className={`ta-card tone-${a.tone}`}
        onClick={onOpen}
        onKeyDown={e => { if (e.key === 'Enter') onOpen(); }}
      >
        <span className="ta-icon"><Icon size={18} /></span>
        <span className="ta-text">
          <small>{a.title}</small>
          <strong>{a.heading}</strong>
          <em>{a.detail}</em>
        </span>
        <ChevronLeft size={16} className="ta-go" />
        <button
          type="button"
          className="ta-close"
          onClick={e => { e.stopPropagation(); dismiss(a); }}
          aria-label="إغلاق التنبيه"
          title="إغلاق التنبيه"
        >
          <X size={14} />
        </button>
      </div>
    );
  };

  if (isMobile) {
    const ToastIcon = toast ? ICONS[toast.alert.kind] : null;
    return (
      <>
        {toast && ToastIcon && !bell.open && (
          <div className="ta-toast-wrap" aria-live="polite">
            {/* Pulled sideways: it goes at once */}
            <SwipeAway key={toast.alert.key} onAway={() => setToast(null)}>
            <div
              role="button"
              tabIndex={0}
              className={`ta-toast tone-${toast.alert.tone}`}
              style={{ animationDuration: `${TOAST_MS}ms` }}
              onAnimationEnd={e => { if (e.target === e.currentTarget) setToast(null); }}
              onClick={() => { setToast(null); open(toast.alert); }}
              onKeyDown={e => { if (e.key === 'Enter') { setToast(null); open(toast.alert); } }}
            >
              <span className="ta-icon"><ToastIcon size={18} /></span>
              <span className="ta-text">
                <small>{toast.alert.title}</small>
                <strong>{toast.alert.heading}</strong>
                <em>{toast.alert.detail}</em>
              </span>
              {toast.more > 0 && (
                <button type="button" className="ta-toast-more" onClick={e => { e.stopPropagation(); setToast(null); alertsBell.open(); }}>
                  +{toast.more}
                </button>
              )}
            </div>
            </SwipeAway>
          </div>
        )}
        {bell.open && (
          <MobileSheet title={listed.length ? `التنبيهات (${listed.length})` : 'التنبيهات'} onClose={alertsBell.close}>
            {listed.length === 0 ? (
              <div className="ta-empty">
                <Bell size={28} />
                <span>لا توجد تنبيهات</span>
              </div>
            ) : (
              <div className="ta-list ta-sheet-list">
                {/* Pulled sideways: closed, like its ✕ */}
                {listed.map(a => (
                  <SwipeAway key={a.key} onAway={() => dismiss(a)}>
                    {card(a, () => { alertsBell.close(); open(a); })}
                  </SwipeAway>
                ))}
              </div>
            )}
          </MobileSheet>
        )}
      </>
    );
  }

  if (folded) {
    return (
      <button type="button" className="ta-bell" onClick={() => fold(null)} aria-label={`${alerts.length} تنبيه`}>
        <Bell size={20} />
        <b>{alerts.length}</b>
      </button>
    );
  }

  // Desktops show up to three; the others behind "+N"
  const max = 3;
  const shown = expanded ? alerts : alerts.slice(0, max);
  const hidden = alerts.length - shown.length;

  return (
    <aside className="ta-stack" aria-label="التنبيهات" aria-live="polite">
      <div className="ta-head">
        <span><Bell size={14} />التنبيهات <b>{alerts.length}</b></span>
        <button type="button" onClick={() => { setExpanded(false); fold(alerts.map(a => a.key)); }} aria-label="طي التنبيهات" title="طي التنبيهات">
          <ChevronDown size={16} />
        </button>
      </div>

      <div className="ta-list">
        {shown.map(a => card(a, () => open(a)))}
      </div>

      {hidden > 0 && (
        <button type="button" className="ta-more" onClick={() => setExpanded(true)}>+{hidden} تنبيه آخر</button>
      )}
      {expanded && alerts.length > max && (
        <button type="button" className="ta-more" onClick={() => setExpanded(false)}>عرض أقل</button>
      )}
    </aside>
  );
};
