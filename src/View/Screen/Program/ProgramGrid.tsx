import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { lanesOf, typeMeta, minutes, taskStateOf, type Entry, type Member } from './program_model';
import { editableNow } from '../../../core/functions/editWindow';
import type { ProgramController } from './ProgramController';
import { MemberCell } from './MemberCell';
import { useMemberDrag } from './useMemberDrag';
import { slotUnder, useCells } from './useCells';
import { useLongPress } from './useLongPress';

/** An activity being dragged (to a cell, or to another day on top) */
export const DRAG = 'application/x-kn-program-entry';
/** A cancelled activity dragged from the tray at the bottom: its id */
export const PARK_DRAG = 'application/x-kn-program-parked';
/** Ctrl (⌥ on a Mac) held while dragging an activity: a copy, the first one staying where it was */
export const copying = (e: React.DragEvent) => e.ctrlKey || e.altKey;

/**
 * The computer's grid: the members down the side, the day's slots across (as the presentation). A tap on an empty cell
 * adds an activity there; several cells of a member taken with the mouse (pressed and drawn over them, or Ctrl and a click
 * on each) make one activity over them all; an activity is dragged to another cell (member / slot), stretched by its edge over more
 * slots, or tapped to edit it. A member is dragged up or down to another place (or held, then moved with the arrows).
 */
export const ProgramGrid: React.FC<{ c: ProgramController; members: Member[] }> = ({ c, members }) => {
  const press = useLongPress();
  const canDelete = c.allowed('delete');
  const choosing = c.selected.length > 0;
  const tap = (e: Entry) => {
    if (press.consumed()) return;
    // A leader: only in the ten minutes after it was added
    if (!editableNow(e)) return;
    if (choosing) { if (canDelete) c.toggleSelect(e.id); return; }
    if (canEdit) c.setDraft({ entry: e, date: e.date });
  };
  const slots = c.week?.slots || [];
  const canAdd = c.allowed('add');
  const canEdit = c.allowed('edit');
  const [over, setOver] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const hold = useMemberDrag(c, gridRef);
  const cells = useCells(gridRef, slots, canAdd, (user, from, span) => c.setDraft({ date: c.date, user_id: user, slot_id: slots[from].id, span }));
  const { taking, stretch } = cells;

  // The times row stays in sight under the page's top bar while the page scrolls down (the grid's own sideways
  // scroll keeps CSS «sticky» from doing it): moved down by as much as the grid went under the bar
  useEffect(() => {
    const grid = gridRef.current;
    const wrap = grid?.parentElement;
    const page = grid?.closest('.main-content');
    if (!grid || !wrap || !page) return;
    const place = () => {
      const bar = document.querySelector('.pg-sticky')?.getBoundingClientRect().bottom ?? page.getBoundingClientRect().top;
      const box = wrap.getBoundingClientRect();
      const head = (grid.querySelector('.pg-head') as HTMLElement | null)?.offsetHeight || 0;
      const y = Math.max(0, Math.min(bar - box.top, box.height - head * 2));
      wrap.style.setProperty('--pg-head-y', `${y}px`);
      wrap.classList.toggle('pg-head-lifted', y > 0);
    };
    place();
    page.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => { page.removeEventListener('scroll', place); window.removeEventListener('resize', place); };
  });

  // Now (today only): its slot's column is marked
  const nowSlot = useMemo(() => {
    if (!c.week || c.date !== c.week.today) return -1;
    const d = new Date();
    const m = d.getHours() * 60 + d.getMinutes();
    return slots.findIndex(s => minutes(s.start_time) <= m && m < minutes(s.end_time));
  }, [c.week, c.date, slots]);

  const byMember = useMemo(() => {
    const map = new Map<number, Entry[]>();
    c.dayEntries.forEach(e => map.set(e.user_id, [...(map.get(e.user_id) || []), e]));
    return map;
  }, [c.dayEntries]);

  const drop = (e: React.DragEvent, userId: number, slotIndex: number) => {
    setOver(null);
    // From the tray: back into the grid, there (its length kept, within the day)
    const parkedId = Number(e.dataTransfer.getData(PARK_DRAG));
    if (parkedId) {
      const p = (c.week?.parked || []).find(x => x.id === parkedId);
      const slot = slots[slotIndex];
      if (!p || !slot) return;
      e.preventDefault();
      c.restoreParked(p, { user_id: userId, slot_id: slot.id, span: Math.min(p.span, slots.length - slotIndex) });
      return;
    }
    const id = Number(e.dataTransfer.getData(DRAG));
    const entry = c.dayEntries.find(x => x.id === id);
    if (!entry) return;
    e.preventDefault();
    const slot = slots[slotIndex];
    if (!slot || (entry.user_id === userId && entry.slot_id === slot.id)) return;
    // Its length kept, within the day
    const span = Math.min(entry.span, slots.length - slotIndex);
    // Ctrl held: copied there, left where it was too
    if (copying(e)) c.copyEntry(entry, { user_id: userId, slot_id: slot.id, span });
    else c.moveEntry(entry, { user_id: userId, slot_id: slot.id, span });
  };

  const allowDrop = (e: React.DragEvent, key: string) => {
    if (!e.dataTransfer.types.includes(DRAG) && !(e.dataTransfer.types.includes(PARK_DRAG) && canAdd)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = copying(e) && e.dataTransfer.types.includes(DRAG) ? 'copy' : 'move';
    if (over !== key) setOver(key);
  };

  const columns = `150px repeat(${slots.length}, minmax(96px, 1fr))`;
  let row = 2;

  return (
    <div className="pg-grid-wrap">
      <div ref={gridRef} className="pg-grid" style={{ gridTemplateColumns: columns }} role="grid" aria-label="الشبكة البرامجية">
        <div className="pg-corner" style={{ gridRow: 1, gridColumn: 1 }} />
        {slots.map((s, i) => (
          <div key={s.id} className={`pg-head ${i === nowSlot ? 'now' : ''}`} style={{ gridRow: 1, gridColumn: i + 2 }} title={`${s.start_time} – ${s.end_time}`}>
            {s.start_time}
            {i === nowSlot && <small>الآن</small>}
          </div>
        ))}

        {members.map(m => {
          const { placed, count: lanes } = lanesOf(byMember.get(m.id) || [], slots);
          // The slots taken by an activity: their «+» sits in a free line under the activities (another one at the same time)
          const taken = new Set(placed.flatMap(p => Array.from({ length: p.end - p.start + 1 }, (_, k) => p.start + k)));
          const count = placed.length && canAdd ? lanes + 1 : lanes;
          const top = row;
          row += count;
          return (
            <React.Fragment key={m.id}>
              <MemberCell c={c} m={m} top={top} count={count} onHold={hold} />
              {slots.map((s, i) => {
                const key = `${m.id}:${s.id}`;
                return (
                  <div
                    key={key}
                    className={`pg-cell ${i === nowSlot ? 'now' : ''} ${over === key ? 'drop' : ''}`}
                    style={{ gridRow: `${top} / span ${count}`, gridColumn: i + 2 }}
                    onPointerDown={e => cells.startTaking(e, m.id, i)}
                    onDragOver={e => allowDrop(e, key)}
                    onDragLeave={() => setOver(o => (o === key ? null : o))}
                    onDrop={e => drop(e, m.id, i)}
                  >
                    {canAdd && (
                      <button type="button" className={`pg-add ${taken.has(i) ? 'more' : ''}`} title={taken.has(i) ? 'إضافة نشاط آخر في نفس الوقت' : undefined} onClick={e => { if (e.ctrlKey || e.metaKey) cells.takeCell(m.id, i); else { cells.clearTaking(); c.setDraft({ date: c.date, user_id: m.id, slot_id: s.id }); } }} aria-label={`إضافة نشاط لـ ${m.name} في ${s.start_time}`}>
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
              {taking?.user === m.id && (
                <div className="pg-taking" style={{ gridRow: `${top} / span ${count}`, gridColumn: `${taking.from + 2} / span ${taking.to - taking.from + 1}` }}>
                  {slots[taking.from].start_time} – {slots[taking.to].end_time}
                </div>
              )}
              {placed.map(({ e, start, lane }) => {
                const meta = typeMeta(e.type);
                const span = stretch?.id === e.id ? stretch.span : e.span;
                const done = e.task_status === 'done';
                return (
                  <div
                    key={e.id}
                    {...(canDelete && editableNow(e) ? press.bind(() => { if (!c.selected.includes(e.id)) c.toggleSelect(e.id); }) : {})}
                    className={`pg-entry pg-tone-${meta.tone} ${done ? 'done' : ''} ${c.selected.includes(e.id) ? 'chosen' : ''}`}
                    aria-pressed={choosing ? c.selected.includes(e.id) : undefined}
                    style={{ gridRow: top + lane, gridColumn: `${start + 2} / span ${Math.min(span, slots.length - start)}` }}
                    draggable={canEdit && !choosing && editableNow(e)}
                    onDragStart={ev => { press.stop(); ev.dataTransfer.setData(DRAG, String(e.id)); ev.dataTransfer.effectAllowed = 'copyMove'; }}
                    onDragOver={ev => allowDrop(ev, `${m.id}:entry`)}
                    onDrop={ev => drop(ev, m.id, slotUnder(ev.currentTarget, ev.clientX, start, e.span, slots.length))}
                    role="button"
                    tabIndex={0}
                    onClick={() => tap(e)}
                    onKeyDown={ev => { if (ev.key === 'Enter') tap(e); }}
                    title={`${e.type === 'other' ? (e.title || meta.label) : `${meta.label}${e.title ? ` · ${e.title}` : ''}`}${canEdit && editableNow(e) ? '\nCtrl + سحب: نسخ' : ''}`}
                  >
                    {(() => { const st = taskStateOf(e, slots); return <span className={`pg-state st-${st.key}`} title={st.label} aria-label={st.label}><st.icon size={15} /></span>; })()}
                    <span className="pg-entry-text">
                      <strong>{e.title || meta.label}</strong>
                      {e.title && e.type !== 'other' && <small>{meta.label}</small>}
                    </span>
                    {c.selected.includes(e.id) && <span className="pg-chosen-mark" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>}
                    {canEdit && !choosing && editableNow(e) && (
                      <span className="pg-stretch" onPointerDown={ev => cells.startStretch(ev, e, start, span => c.moveEntry(e, { span }))} onClick={ev => ev.stopPropagation()} aria-label="مدّ النشاط على فترات أخرى" title="اسحب لمدّ النشاط" />
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
