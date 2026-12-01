import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2 } from 'lucide-react';
import { StateIcon } from '../../widget/StateIcon';
import { STATUS_WORDS, TYPE_META, minutes, placeOf, type Entry, type Slot } from './program_model';

/** A publishing activity in its last half hour (the presentation's rule: every 5 minutes, by an alarm) */
export const publishWindow = (from: string, to: string, nowMin: number) => {
  const end = minutes(to);
  const start = Math.max(minutes(from), end - 30);
  return nowMin >= start && nowMin < end;
};

/**
 * «يومي»: one's own activities of the day, in time order, with a «الآن» line where the day is; a publishing activity
 * in its last half hour says so (the reminder also comes as a notice every 5 minutes).
 */
export const MyDay: React.FC<{ entries: Entry[]; slots: Slot[]; today: boolean; title?: string }> = ({ entries, slots, today, title }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const list = entries.map(e => ({ e, ...placeOf(e, slots) })).sort((a, b) => minutes(a.from) - minutes(b.from));
  const nowAt = today ? list.findIndex(x => minutes(x.from) > nowMin) : -1;

  if (!list.length) return <div className="pg-myday empty"><StateIcon /><p className="pg-hint">لا أنشطة في هذا اليوم.</p></div>;

  const line = (
    <div className="pg-now" aria-label="الآن">
      <span>الآن {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}</span>
    </div>
  );

  return (
    <div className="pg-myday">
      {title && <h3 className="pg-myday-title">{title}</h3>}
      {list.map(({ e, from, to }, i) => {
        const meta = TYPE_META[e.type];
        const publishing = today && e.type === 'publish' && publishWindow(from, to, nowMin);
        const live = today && minutes(from) <= nowMin && nowMin < minutes(to);
        return (
          <React.Fragment key={e.id}>
            {today && i === nowAt && line}
            <div className={`pg-item pg-tone-${meta.tone} ${live ? 'live' : ''} ${e.task_status === 'done' ? 'done' : ''}`}>
              <span className="pg-item-time">{from}<small>{to}</small></span>
              <span className="pg-item-icon"><meta.icon size={18} aria-hidden="true" /></span>
              <span className="pg-item-text">
                <strong>{e.title || meta.label}</strong>
                <small>{[e.title && e.type !== 'other' ? meta.label : '', e.task_status ? STATUS_WORDS[e.task_status] || '' : ''].filter(Boolean).join(' · ')}</small>
              </span>
              {e.task_status === 'done' && <CheckCircle2 size={18} className="pg-item-done" aria-label="منجزة" />}
            </div>
            {publishing && (
              <div className="pg-publish"><BellRing size={16} />وقت النشر: انشر كل 5 دقائق حتى {to}</div>
            )}
          </React.Fragment>
        );
      })}
      {today && nowAt === -1 && line}
    </div>
  );
};
