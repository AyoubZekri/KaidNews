import { useEffect, useRef } from 'react';
import client from '../../../core/api/client';

/** «الاستقبال»: a visitor announced to a member, and the member's answer */
export type VisitStatus = 'pending' | 'enter' | 'wait' | 'refuse';

export type VisitPerson = { id: number; name: string; position?: string | null; photo?: string | null };

export type Visit = {
  id: number;
  visitor_name: string;
  origin: string | null;
  reason: string | null;
  status: VisitStatus;
  reply: string | null;
  member: VisitPerson | null;
  created_by: VisitPerson | null;
  created_at: number | null;
  answered_at: number | null;
  reminded_at: number | null;
};

export const STATUS_META: Record<VisitStatus, { label: string; tone: string }> = {
  pending: { label: 'ينتظر الرد', tone: 'blue' },
  enter: { label: 'يدخل', tone: 'green' },
  wait: { label: 'ينتظر', tone: 'amber' },
  refuse: { label: 'لا يدخل', tone: 'red' },
};

/** After this long without an answer, the desk sees «لم يرد» (and may tell them again or ask someone else) */
export const NO_ANSWER_MS = 3 * 60 * 1000;

/** «منذ 3 د» */
export const sinceText = (from: number | null, now: number) => {
  if (!from) return '';
  const m = Math.max(0, Math.floor((now - from) / 60000));
  if (m < 1) return 'الآن';
  if (m < 60) return `منذ ${m} د`;
  return `منذ ${Math.floor(m / 60)} سا ${m % 60 ? `${m % 60} د` : ''}`.trim();
};

export const clockText = (at: number | null) =>
  at ? new Date(at).toLocaleTimeString('ar-DZ-u-nu-latn', { hour: '2-digit', minute: '2-digit', hour12: false }) : '';

/** A day of the archive: «أمس», else its date (14/12) */
export const dayText = (at: number | null) => {
  if (!at) return '';
  const d = new Date(at);
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'أمس';
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

const VERSION_MS = 4000;

/**
 * Asks the server's "has anything changed?" (only a number, read from a file) every few seconds while the page is
 * seen — at once when it is seen again — and calls onChange when the number moves (and at the start).
 */
export const useReceptionVersion = (query: string | null, onChange: () => void) => {
  const changed = useRef(onChange);
  useEffect(() => { changed.current = onChange; }, [onChange]);
  useEffect(() => {
    if (!query) return;
    let last: number | null = null;
    let busy = false;
    let closed = false;
    const check = async () => {
      if (busy || closed || document.visibilityState === 'hidden') return;
      busy = true;
      try {
        const v = Number((await client.get(`/reception/version?${query}`)).data?.version ?? 0);
        if (!closed && v !== last) { last = v; changed.current(); }
      } catch {
        // The next check tries again
      } finally {
        busy = false;
      }
    };
    check();
    const timer = window.setInterval(check, VERSION_MS);
    const seen = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', seen);
    window.addEventListener('focus', seen);
    return () => {
      closed = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', seen);
      window.removeEventListener('focus', seen);
    };
  }, [query]);
};
