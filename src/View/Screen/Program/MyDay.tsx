import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, AlarmClock, Clock3, Sparkles } from 'lucide-react';
import { NATURE_META } from '../Tasks/taskUtils';
import { STATUS_WORDS, TYPE_META, minutes, placeOf, type Entry, type Slot } from './program_model';
import './MyDay.css';

/** A publishing activity in its last half hour (the presentation's rule: every 5 minutes, by an alarm) */
export const publishWindow = (from: string, to: string, nowMin: number) => {
  const end = minutes(to);
  const start = Math.max(minutes(from), end - 30);
  return nowMin >= start && nowMin < end;
};

type State = 'done' | 'live' | 'late' | 'next' | 'later' | 'past';

const STATE_WORD: Partial<Record<State, string>> = { done: 'منجزة', live: 'جارية الآن', late: 'متأخرة', next: 'التالية' };

/**
 * «يومي» (without the team's view): one's own activities of the day — a timeline in time order with a «الآن» mark where the day is; a publishing activity in its last half
 * hour says so (the reminder also comes as a notice every 5 minutes).
 */
export const MyDay: React.FC<{ entries: Entry[]; slots: Slot[]; today: boolean; title?: string }> = ({ entries, slots, today }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const list = entries.map(e => ({ e, ...placeOf(e, slots) })).sort((a, b) => minutes(a.from) - minutes(b.from));
  const nextIndex = today ? list.findIndex(x => minutes(x.from) > nowMin && x.e.task_status !== 'done') : -1;
  const stateOf = (x: (typeof list)[number], i: number): State => {
    if (x.e.task_status === 'done') return 'done';
    if (!today) return 'later';
    if (minutes(x.from) <= nowMin && nowMin < minutes(x.to)) return 'live';
    if (minutes(x.to) <= nowMin) return x.e.task_status && x.e.task_status !== 'cancelled' ? 'late' : 'past';
    return i === nextIndex ? 'next' : 'later';
  };
  // Where the «الآن» mark goes: before the first activity not started yet
  const nowAt = today ? list.findIndex(x => minutes(x.from) > nowMin) : -1;

  if (!list.length) {
    return (
      <div className="md">
        <div className="md-empty">
          <span className="md-empty-icon"><Sparkles size={30} /></span>
          <strong>لا أنشطة في هذا اليوم</strong>
          <small>ستظهر هنا الأنشطة التي تُسند إليك في الشبكة البرامجية.</small>
        </div>
      </div>
    );
  }

  const nowMark = (
    <li className="md-now" aria-label={`الآن ${clock}`}>
      <span className="md-dot" />
      <span className="md-now-row"><span className="md-now-pill"><Clock3 size={13} />الآن <b dir="ltr">{clock}</b></span><span className="md-now-rule" /></span>
    </li>
  );

  return (
    <div className="md">
      <ol className="md-line">
        {list.map((x, i) => {
          const { e, from, to } = x;
          const meta = TYPE_META[e.type] || TYPE_META.other;
          const state = stateOf(x, i);
          const nature = e.nature ? NATURE_META[e.nature] : null;
          const publishing = today && e.type === 'publish' && !e.task_deleted && publishWindow(from, to, nowMin);
          const word = STATE_WORD[state] || (e.task_status ? STATUS_WORDS[e.task_status] : '');
          return (
            <React.Fragment key={e.id}>
              {today && i === nowAt && nowMark}
              <li className={`md-item is-${state} pg-tone-${meta.tone}`}>
                <span className="md-time" dir="ltr"><b>{from}</b><small>{to}</small></span>
                <span className="md-dot">
                  {state === 'done' ? <CheckCircle2 size={14} /> : state === 'late' ? <AlarmClock size={13} /> : null}
                </span>
                <div className="md-card">
                  <span className="md-card-icon"><meta.icon size={19} aria-hidden="true" /></span>
                  <span className="md-card-text">
                    <strong>{e.title || meta.label}</strong>
                    <small>
                      {nature && <span className="md-nature"><nature.icon size={13} />{nature.label}</span>}
                      {e.title && e.type !== 'other' && <span>{meta.label}</span>}
                    </small>
                  </span>
                  {word && <span className={`md-chip is-${state}`}>{word}</span>}
                </div>
              </li>
              {publishing && (
                <li className="md-publish"><BellRing size={16} />وقت النشر: انشر كل 5 دقائق حتى <b dir="ltr">{to}</b></li>
              )}
            </React.Fragment>
          );
        })}
        {today && nowAt === -1 && nowMark}
      </ol>
    </div>
  );
};
