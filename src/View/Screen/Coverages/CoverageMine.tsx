import React from 'react';
import { StickyNote, Clock } from 'lucide-react';
import { minutes } from '../Program/program_model';
import { isPast } from './coverage_model';
import { STATUS_META } from '../Tasks/taskUtils';
import type { CoveragesController } from './useCoverages';

/**
 * Without «view»: only the coverages one is given, that day, in time order — no grid, no members, no search. Each a
 * card: its start, its name, its state («منجزة» / «ملغاة») and its note, if any. A tap opens its picture or file.
 */
export const CoverageMine: React.FC<{ c: CoveragesController; mobile: boolean }> = ({ c, mobile }) => {
  const today = c.range?.today || '';
  const list = [...c.dayList].sort((a, b) => minutes(a.from) - minutes(b.from) || a.id - b.id);
  if (!list.length) return <p className="pg-hint cv-mine-empty">لا تغطيات.</p>;
  return (
    <div className={`cv-mine ${mobile ? 'phone' : ''}`}>
      {list.map(cv => {
        const past = isPast(cv, today);
        const tone = cv.status === 'cancelled' || past ? 'gray' : 'red';
        return (
          <button
            key={cv.id}
            type="button"
            onClick={() => c.openCoverage(cv)}
            className={`cv-mine-card tone-${tone} ${cv.status ? `st-${cv.status}` : ''} ${cv.poster ? 'has-file' : ''}`}
          >
            <span className="cv-mine-time" dir="ltr"><Clock size={14} />{cv.from}</span>
            <span className="cv-mine-body">
              <strong>{cv.title}</strong>
              {cv.status && (
                <span className={`cv-mine-state st-${cv.status}`}>
                  {React.createElement(STATUS_META[cv.status].icon, { size: 15 })}
                  {STATUS_META[cv.status].label}
                </span>
              )}
              {cv.note && <span className="cv-mine-note"><StickyNote size={14} /><span>{cv.note}</span></span>}
            </span>
          </button>
        );
      })}
    </div>
  );
};
