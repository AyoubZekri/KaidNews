import React, { useRef, useState } from 'react';
import { Plus, Check, ChevronDown } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import { fileUrl } from '../../../LinkApi';
import { typeMeta, minutes, placeOf, taskStateOf, type Entry, type Member } from './program_model';
import { editableNow } from '../../../core/functions/editWindow';
import type { ProgramController } from './ProgramController';
import { useLongPress } from './useLongPress';
import { useMemberDrag } from './useMemberDrag';

/** The phone's team day (the grid is too wide for it): each member's card, their activities in time order */
export const TeamDay: React.FC<{ c: ProgramController; members: Member[] }> = ({ c, members }) => {
  const slots = c.week?.slots || [];
  const canAdd = c.allowed('add');
  const canEdit = c.allowed('edit');
  const canDelete = c.allowed('delete');
  const press = useLongPress();
  // Held: chosen (edited, moved with the arrows), or drawn up or down with the finger
  const box = useRef<HTMLDivElement>(null);
  const hold = useMemberDrag(c, box);
  // The members whose activities are shown: every card starts closed, a tap on its head opens / closes it
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const toggle = (id: number) => {
    // A member held: chosen, to move up or down; another one is then taken by a tap
    if (press.consumed()) return;
    if (c.pickedMember !== null) { c.pickMember(c.pickedMember === id ? null : id); return; }
    setOpen(o => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  };
  const isHidden = (id: number) => !open.has(id);
  const choosing = c.selected.length > 0;
  // A long press chooses; while choosing, a tap adds / removes; otherwise it opens the activity
  const tap = (e: Entry) => {
    if (press.consumed()) return;
    // A leader: only in the ten minutes after it was added
    if (!editableNow(e)) return;
    if (choosing) { if (canDelete) c.toggleSelect(e.id); return; }
    if (canEdit) c.setDraft({ entry: e, date: e.date });
  };
  return (
    <div className="pg-team" ref={box}>
      {members.map(m => {
        const list = c.dayEntries.filter(e => e.user_id === m.id).map(e => ({ e, ...placeOf(e, slots) })).sort((a, b) => minutes(a.from) - minutes(b.from));
        return (
          <article key={m.id} data-member={m.id} className={`pg-team-card ${isHidden(m.id) ? 'folded' : ''} ${c.pickedMember === m.id ? 'picked' : ''}`}>
            <header>
              <button type="button" className="pg-team-head" {...(c.canPick ? press.bind(() => { c.pickMember(m.id); hold(m.id); }) : {})} onClick={() => toggle(m.id)} aria-expanded={!isHidden(m.id)} aria-label={`${isHidden(m.id) ? 'إظهار' : 'إخفاء'} أنشطة ${m.name}`}>
                <img src={m.photo ? fileUrl(m.photo) : defaultAvatar} alt="" onError={e => { e.currentTarget.src = defaultAvatar; }} />
                <span><strong>{m.name}</strong>{m.position && <small>{m.position}</small>}</span>
                {list.length > 0 && <em className="pg-team-count" aria-label={`${list.length} أنشطة`}>{list.length}</em>}
                <ChevronDown size={18} className="pg-team-caret" />
              </button>
              {canAdd && (
                <button type="button" className="pg-icon-btn" onClick={() => c.setDraft({ date: c.date, user_id: m.id, slot_id: slots[0]?.id })} aria-label={`إضافة نشاط لـ ${m.name}`}><Plus size={18} /></button>
              )}
            </header>
            {isHidden(m.id) ? null : list.length === 0 ? <p className="pg-hint">لا أنشطة.</p> : (
              <div className="pg-team-list">
                {list.map(({ e, from, to }) => {
                  const meta = typeMeta(e.type);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      {...(canDelete && editableNow(e) ? press.bind(() => { if (!c.selected.includes(e.id)) c.toggleSelect(e.id); }) : {})}
                      className={`pg-team-item pg-tone-${meta.tone} ${e.task_status === 'done' ? 'done' : ''} ${c.selected.includes(e.id) ? 'chosen' : ''}`}
                      aria-pressed={choosing ? c.selected.includes(e.id) : undefined}
                      onClick={() => tap(e)}
                    >
                      {c.selected.includes(e.id) ? <span className="pg-chosen-mark inline" aria-hidden="true"><Check size={12} strokeWidth={3} /></span> : (() => { const st = taskStateOf(e, slots); return <span className={`pg-state st-${st.key}`} title={st.label} aria-label={st.label}><st.icon size={16} /></span>; })()}
                      <strong>{e.title || meta.label}{e.title && e.type !== 'other' && <em>{meta.label}</em>}</strong>
                      <small>{from}–{to}</small>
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
