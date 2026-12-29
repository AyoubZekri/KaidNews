import React, { useRef, useState } from 'react';
import { Plus, ChevronDown, Check } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import { fileUrl } from '../../../LinkApi';
import { minutes, type Member } from '../Program/program_model';
import { isPast } from './coverage_model';
import { CoverageChip } from './CoverageGrid';
import { useCoveragePress } from './useCoveragePress';
import { useLongPress } from '../Program/useLongPress';
import { useMemberDrag } from '../Program/useMemberDrag';
import type { CoveragesController } from './useCoverages';

/**
 * The phone's day (the grid is too wide for it), as the program's: each member's card, their coverages in time order.
 * «+» on a member: a coverage for them — its slot chosen in the form (the phone has no cells to tap).
 */
export const CoverageTeam: React.FC<{ c: CoveragesController; members: Member[] }> = ({ c, members }) => {
  const slots = c.range?.slots || [];
  const today = c.range?.today || '';
  const canAdd = c.allowed('add');
  const pressing = useCoveragePress(c);
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  // A member held: chosen (edited, moved with the arrows), or drawn up or down with the finger
  const press = useLongPress();
  const box = useRef<HTMLDivElement>(null);
  const hold = useMemberDrag(c, box);
  const toggle = (id: number) => {
    if (press.consumed()) return;
    if (c.pickedMember !== null) { c.pickMember(c.pickedMember === id ? null : id); return; }
    setOpen(o => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };
  return (
    <div className="pg-team" ref={box}>
      {members.map(m => {
        const list = c.dayList.filter(cv => cv.user_id === m.id).sort((a, b) => minutes(a.from) - minutes(b.from) || a.id - b.id);
        const hidden = !open.has(m.id);
        return (
          <article key={m.id} data-member={m.id} className={`pg-team-card ${hidden ? 'folded' : ''} ${c.pickedMember === m.id ? 'picked' : ''}`}>
            <header>
              <button type="button" className="pg-team-head" {...(c.canPick ? press.bind(() => { c.pickMember(m.id); hold(m.id); }) : {})} onClick={() => toggle(m.id)} aria-expanded={!hidden} aria-label={`${hidden ? 'إظهار' : 'إخفاء'} تغطيات ${m.name}`}>
                <img src={m.photo ? fileUrl(m.photo) : defaultAvatar} alt="" onError={e => { e.currentTarget.src = defaultAvatar; }} />
                <span><strong>{m.name}</strong>{m.position && <small>{m.position}</small>}</span>
                {list.length > 0 && <em className="pg-team-count" aria-label={`${list.length} تغطيات`}>{list.length}</em>}
                <ChevronDown size={18} className="pg-team-caret" />
              </button>
              {canAdd && slots.length > 0 && (
                <button type="button" className="pg-icon-btn" onClick={() => c.setDraft({ date: c.date, user_id: m.id, slot_id: slots[0].id })} aria-label={`إضافة تغطية لـ ${m.name}`}><Plus size={18} /></button>
              )}
            </header>
            {hidden ? null : list.length === 0 ? <p className="pg-hint">لا تغطيات.</p> : (
              <div className="pg-team-list">
                {list.map(cv => {
                  const past = isPast(cv, today);
                  return (
                    <button
                      key={cv.id}
                      type="button"
                      {...pressing.props(cv)}
                      className={`pg-team-item cv-entry pg-tone-${past || cv.status === 'cancelled' ? 'gray' : 'red'} ${past ? 'past' : ''} ${cv.status ? `st-${cv.status}` : ''} ${pressing.chosen(cv)}`}
                    >
                      {c.selected.includes(cv.id) && <span className="pg-chosen-mark inline" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>}
                      <CoverageChip cv={cv} />
                      <small className="cv-team-time" dir="ltr">{cv.from}–{cv.to}</small>
                    </button>
                  );
                })}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};
