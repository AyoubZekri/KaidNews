import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { lanesOf, minutes, type Member } from '../Program/program_model';
import { MemberCell } from '../Program/MemberCell';
import { useMemberDrag } from '../Program/useMemberDrag';
import { slotUnder, useCells } from '../Program/useCells';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { canAttach, COVERAGE_DRAG, isPast, type Coverage } from './coverage_model';
import { STATUS_META } from '../Tasks/taskUtils';
import type { CoveragesController } from './useCoverages';
import { editableNow } from '../../../core/functions/editWindow';
import { useCoveragePress } from './useCoveragePress';

/** A coverage being dragged to another cell */
const DRAG = COVERAGE_DRAG;

/** How long a picture rests on a cell before the next ones are taken with it (ms) */
const REST = 350;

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
 * coverage there (its member and time are the cell's), several cells taken with the mouse make one over them all, and a
 * picture dropped on one from the computer (held on it a moment, then drawn over the next ones: over them all) asks only
 * for its name; a coverage is tapped to open its picture or file, long-pressed to choose it
 * (its state, note, delete), dragged to another cell, or stretched by its edge over more.
 */
export const CoverageGrid: React.FC<{ c: CoveragesController; members: Member[] }> = ({ c, members }) => {
  const slots = useMemo(() => c.range?.slots || [], [c.range]);
  const today = c.range?.today || '';
  const canAdd = c.allowed('add');
  const canEdit = c.allowed('edit');
  const [over, setOver] = useState<string | null>(null);
  const pressing = useCoveragePress(c);
  const gridRef = useRef<HTMLDivElement>(null);
  const hold = useMemberDrag(c, gridRef);
  const cells = useCells(gridRef, slots, canAdd, (user, from, span) => c.setDraft({ date: c.date, user_id: user, slot_id: slots[from].id, span }));
  const { taking, stretch } = cells;

  // A file let go beside the cells: the browser does not leave the page to open it
  useEffect(() => {
    const keep = (e: DragEvent) => {
      if (e.defaultPrevented || !e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'none';
    };
    window.addEventListener('dragover', keep);
    window.addEventListener('drop', keep);
    return () => { window.removeEventListener('dragover', keep); window.removeEventListener('drop', keep); };
  }, []);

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

  // A picture from the computer over the cells: the one it rests on, then as far as it is drawn in that member's row
  const rest = useRef({ user: 0, at: -1, since: 0, held: false });
  const [aimed, setAimed] = useState<{ user: number; from: number; to: number } | null>(null);
  const aim = (user: number, i: number, now: number) => {
    const r = rest.current;
    if (r.user !== user || (!r.held && r.at !== i)) { rest.current = { user, at: i, since: now, held: false }; setAimed(null); return false; }
    if (!r.held && now - r.since < REST) return false;
    r.held = true;
    const from = Math.min(r.at, i);
    const to = Math.max(r.at, i);
    setAimed(a => (a && a.user === user && a.from === from && a.to === to ? a : { user, from, to }));
    return true;
  };
  const letGo = () => { rest.current = { user: 0, at: -1, since: 0, held: false }; setAimed(null); };

  const drop = (e: React.DragEvent, userId: number, at: number) => {
    setOver(null);
    const range = aimed?.user === userId ? aimed : null;
    letGo();
    const slot = slots[at];
    if (!slot) return;
    // A picture from the computer: a coverage there, only its name to write
    if (canAdd && e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (!file) return;
      if (!canAttach(file)) { showSnackbar('خطأ', 'صورة أو ملف، 20 ميغا على الأكثر', '#ef4444'); return; }
      c.setDraft({ date: c.date, user_id: userId, slot_id: slots[range?.from ?? at].id, span: range ? range.to - range.from + 1 : 1, poster: file });
      return;
    }
    const cv = c.dayList.find(x => x.id === Number(e.dataTransfer.getData(DRAG)));
    if (!cv) return;
    e.preventDefault();
    // Its length kept, within the day
    c.move(cv, { user_id: userId, slot_id: slot.id, span: Math.min(cv.span, slots.length - at) });
  };
  const allowDrop = (e: React.DragEvent, userId: number, at: number) => {
    const file = canAdd && e.dataTransfer.types.includes('Files');
    if (!file && !e.dataTransfer.types.includes(DRAG)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = file ? 'copy' : 'move';
    const key = file && aim(userId, at, e.timeStamp) ? null : `${userId}:${slots[at]?.id}`;
    if (over !== key) setOver(key);
  };

  // The cells being taken, with the mouse or with a picture
  const marked = taking || aimed;
  const columns = `150px repeat(${slots.length}, minmax(110px, 1fr))`;
  // Each member's rows: their coverages (two at the same time: one under the other), and a free line for «+»
  const rows = members.reduce<({ m: Member; top: number; count: number } & Pick<ReturnType<typeof lanesOf<Coverage>>, 'placed'>)[]>((out, m) => {
    const { placed, count: lanes } = lanesOf(c.dayList.filter(cv => cv.user_id === m.id), slots);
    const last = out[out.length - 1];
    return [...out, { m, placed, top: last ? last.top + last.count : 2, count: placed.length && canAdd ? lanes + 1 : lanes }];
  }, []);

  return (
    <div className="pg-grid-wrap">
      <div ref={gridRef} className="pg-grid cv-grid-table" style={{ gridTemplateColumns: columns }} role="grid" aria-label="التغطيات"
        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) letGo(); }}>
        <div className="pg-corner" style={{ gridRow: 1, gridColumn: 1 }} />
        {slots.map((s, i) => (
          <div key={s.id} className={`pg-head ${i === nowSlot ? 'now' : ''}`} style={{ gridRow: 1, gridColumn: i + 2 }} title={`${s.start_time} – ${s.end_time}`}>
            {s.start_time}
            {i === nowSlot && <small>الآن</small>}
          </div>
        ))}

        {rows.map(({ m, placed, top, count }) => {
          const covered = new Set(placed.flatMap(p => Array.from({ length: p.end - p.start + 1 }, (_, k) => p.start + k)));
          return (
            <React.Fragment key={m.id}>
              <MemberCell c={c} m={m} top={top} count={count} onHold={hold} />
              {slots.map((s, i) => {
                const key = `${m.id}:${s.id}`;
                const taken = covered.has(i);
                return (
                  <div
                    key={key}
                    className={`pg-cell ${i === nowSlot ? 'now' : ''} ${over === key ? 'drop' : ''}`}
                    style={{ gridRow: `${top} / span ${count}`, gridColumn: i + 2 }}
                    onPointerDown={e => cells.startTaking(e, m.id, i)}
                    onDragOver={e => allowDrop(e, m.id, i)}
                    onDragLeave={() => setOver(o => (o === key ? null : o))}
                    onDrop={e => drop(e, m.id, i)}
                  >
                    {canAdd && (
                      <button
                        type="button"
                        className={`pg-add ${taken ? 'more' : ''}`}
                        title={taken ? 'إضافة تغطية أخرى في نفس الوقت' : undefined}
                        onClick={e => { if (e.ctrlKey || e.metaKey) cells.takeCell(m.id, i); else { cells.clearTaking(); c.setDraft({ date: c.date, user_id: m.id, slot_id: s.id }); } }}
                        aria-label={`إضافة تغطية لـ ${m.name} في ${s.start_time}`}
                      >
                        <Plus size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
              {marked?.user === m.id && (
                <div className="pg-taking" style={{ gridRow: `${top} / span ${count}`, gridColumn: `${marked.from + 2} / span ${marked.to - marked.from + 1}` }}>
                  {slots[marked.from].start_time} – {slots[marked.to].end_time}
                </div>
              )}
              {placed.map(({ e: cv, start, lane }) => {
                const span = Math.min(stretch?.id === cv.id ? stretch.span : cv.span, slots.length - start);
                const under = (ev: React.DragEvent<HTMLElement>) => slotUnder(ev.currentTarget, ev.clientX, start, span, slots.length);
                const past = isPast(cv, today);
                return (
                  <div
                    key={cv.id}
                    {...pressing.props(cv)}
                    className={`pg-entry cv-entry pg-tone-${past || cv.status === 'cancelled' ? 'gray' : 'red'} ${past ? 'past' : ''} ${cv.status ? `st-${cv.status}` : ''} ${pressing.chosen(cv)}`}
                    style={{ gridRow: top + lane, gridColumn: `${start + 2} / span ${span}` }}
                    draggable={canEdit && editableNow(cv)}
                    onDragStart={ev => { pressing.stop(); ev.dataTransfer.setData(DRAG, String(cv.id)); ev.dataTransfer.effectAllowed = 'move'; }}
                    onDragOver={ev => allowDrop(ev, m.id, under(ev))}
                    onDrop={ev => drop(ev, m.id, under(ev))}
                    role="button"
                    tabIndex={0}
                    onKeyDown={ev => { if (ev.key === 'Enter') c.openCoverage(cv); }}
                    title={`${cv.title} · ${cv.from}–${cv.to}${cv.status ? ` · ${STATUS_META[cv.status].label}` : ''}`}
                  >
                    <CoverageChip cv={cv} />
                    {c.selected.includes(cv.id) && <span className="pg-chosen-mark" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>}
                    {canEdit && !c.selected.length && editableNow(cv) && (
                      <span className="pg-stretch" onPointerDown={ev => cells.startStretch(ev, cv, start, n => c.move(cv, { span: n }))} onClick={ev => ev.stopPropagation()} aria-label="مدّ التغطية على فترات أخرى" title="اسحب لمدّ التغطية" />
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
