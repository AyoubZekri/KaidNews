import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Check } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import { fileUrl } from '../../../LinkApi';
import { minutes, type Member } from '../Program/program_model';
import { COVERAGE_DRAG, isPast, type Coverage } from './coverage_model';
import { STATUS_META } from '../Tasks/taskUtils';
import type { CoveragesController } from './useCoverages';
import { editableNow } from '../../../core/functions/editWindow';
import { useCoveragePress } from './useCoveragePress';

/** A coverage being dragged to another cell */
const DRAG = COVERAGE_DRAG;

/** A coverage's look in the grid (and the phone's list): its name and its state's icon («طور الإنجاز» / «منجزة» / «ملغاة») only */
export const CoverageChip: React.FC<{ cv: Coverage }> = ({ cv }) => (
  <>
    <span className="pg-entry-text"><strong>{cv.title}</strong></span>
    {cv.status && (
      <span className={`cv-state st-${cv.status}`} role="img" aria-label={STATUS_META[cv.status].label} title={STATUS_META[cv.status].label}>
        {React.createElement(STATUS_META[cv.status].icon, { size: 16 })}
      </span>
    )}
  </>
);

/**
 * The computer's grid, as «الشبكة البرامجية»: the members down the side, the slots across. A tap on a cell adds a
 * coverage there (its member and time are the cell's); a coverage is tapped to open its picture or file, long-pressed to choose it
 * (its state, note, delete), or dragged to another cell.
 */
export const CoverageGrid: React.FC<{ c: CoveragesController; members: Member[] }> = ({ c, members }) => {
  const slots = useMemo(() => c.range?.slots || [], [c.range]);
  const today = c.range?.today || '';
  const canAdd = c.allowed('add');
  const canEdit = c.allowed('edit');
  const [over, setOver] = useState<string | null>(null);
  const pressing = useCoveragePress(c);
  const gridRef = useRef<HTMLDivElement>(null);

  // The times row stays in sight under the page's top bar while the page scrolls (as the program's grid)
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
    if (c.date !== today) return -1;
    const d = new Date();
    const m = d.getHours() * 60 + d.getMinutes();
    return slots.findIndex(s => minutes(s.start_time) <= m && m < minutes(s.end_time));
  }, [c.date, today, slots]);

  const drop = (e: React.DragEvent, userId: number, slotId: number) => {
    setOver(null);
    const cv = c.dayList.find(x => x.id === Number(e.dataTransfer.getData(DRAG)));
    if (!cv) return;
    e.preventDefault();
    c.move(cv, { user_id: userId, slot_id: slotId });
  };
  const allowDrop = (e: React.DragEvent, key: string) => {
    if (!e.dataTransfer.types.includes(DRAG)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (over !== key) setOver(key);
  };

  const columns = `150px repeat(${slots.length}, minmax(110px, 1fr))`;
  // Each member's rows: their coverages by slot (two in the same slot: one under the other), and a free line for «+»
  const rows = members.reduce<{ m: typeof members[number]; bySlot: Map<number, Coverage[]>; top: number; count: number }[]>((out, m) => {
    const bySlot = new Map<number, Coverage[]>();
    c.dayList.filter(cv => cv.user_id === m.id).forEach(cv => bySlot.set(cv.slot_id, [...(bySlot.get(cv.slot_id) || []), cv]));
    const lanes = Math.max(1, ...[...bySlot.values()].map(l => l.length));
    const count = bySlot.size && canAdd ? lanes + 1 : lanes;
    const last = out[out.length - 1];
    return [...out, { m, bySlot, top: last ? last.top + last.count : 2, count }];
  }, []);

  return (
    <div className="pg-grid-wrap">
      <div ref={gridRef} className="pg-grid cv-grid-table" style={{ gridTemplateColumns: columns }} role="grid" aria-label="التغطيات">
        <div className="pg-corner" style={{ gridRow: 1, gridColumn: 1 }} />
        {slots.map((s, i) => (
          <div key={s.id} className={`pg-head ${i === nowSlot ? 'now' : ''}`} style={{ gridRow: 1, gridColumn: i + 2 }} title={`${s.start_time} – ${s.end_time}`}>
            {s.start_time}
            {i === nowSlot && <small>الآن</small>}
          </div>
        ))}

        {rows.map(({ m, bySlot, top, count }) => {
          return (
            <React.Fragment key={m.id}>
              <div className="pg-member" style={{ gridRow: `${top} / span ${count}`, gridColumn: 1 }}>
                <img src={m.photo ? fileUrl(m.photo) : defaultAvatar} alt="" onError={e => { e.currentTarget.src = defaultAvatar; }} />
                <span><strong>{m.name}</strong>{m.position && <small>{m.position}</small>}</span>
              </div>
              {slots.map((s, i) => {
                const key = `${m.id}:${s.id}`;
                const taken = bySlot.has(s.id);
                return (
                  <div
                    key={key}
                    className={`pg-cell ${i === nowSlot ? 'now' : ''} ${over === key ? 'drop' : ''}`}
                    style={{ gridRow: `${top} / span ${count}`, gridColumn: i + 2 }}
                    onDragOver={e => allowDrop(e, key)}
                    onDragLeave={() => setOver(o => (o === key ? null : o))}
                    onDrop={e => drop(e, m.id, s.id)}
                  >
                    {canAdd && (
                      <button
                        type="button"
                        className={`pg-add ${taken ? 'more' : ''}`}
                        title={taken ? 'إضافة تغطية أخرى في نفس الوقت' : undefined}
                        onClick={() => c.setDraft({ date: c.date, user_id: m.id, slot_id: s.id })}
                        aria-label={`إضافة تغطية لـ ${m.name} في ${s.start_time}`}
                      >
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
              {[...bySlot.entries()].flatMap(([slotId, list]) => list.map((cv, lane) => {
                const col = slots.findIndex(s => s.id === slotId);
                if (col < 0) return null;
                const past = isPast(cv, today);
                return (
                  <div
                    key={cv.id}
                    {...pressing.props(cv)}
                    className={`pg-entry cv-entry pg-tone-${past || cv.status === 'cancelled' ? 'gray' : 'red'} ${past ? 'past' : ''} ${cv.status ? `st-${cv.status}` : ''} ${pressing.chosen(cv)}`}
                    style={{ gridRow: top + lane, gridColumn: col + 2 }}
                    draggable={canEdit && editableNow(cv)}
                    onDragStart={ev => { pressing.stop(); ev.dataTransfer.setData(DRAG, String(cv.id)); ev.dataTransfer.effectAllowed = 'move'; }}
                    onDragOver={ev => allowDrop(ev, `${m.id}:${slotId}`)}
                    onDrop={ev => drop(ev, m.id, slotId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={ev => { if (ev.key === 'Enter') c.openCoverage(cv); }}
                    title={`${cv.title} · ${cv.from}–${cv.to}${cv.status ? ` · ${STATUS_META[cv.status].label}` : ''}`}
                  >
                    <CoverageChip cv={cv} />
                    {c.selected.includes(cv.id) && <span className="pg-chosen-mark" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>}
                  </div>
                );
              }))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
