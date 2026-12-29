import { useEffect, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import type { Slot } from './program_model';

/** The slot under the pointer on something that covers several (the day runs right to left) */
export const slotUnder = (el: HTMLElement, x: number, start: number, span: number, count: number) => {
  const r = el.getBoundingClientRect();
  const i = Math.floor((r.right - x) / (r.width / span));
  return Math.min(count - 1, Math.max(0, start + Math.min(span - 1, Math.max(0, i))));
};

/**
 * A grid's cells with the mouse: several of a member taken for one thing over them all (pressed and drawn over them,
 * or Ctrl and a click on each), and something stretched by its edge over more slots.
 */
export const useCells = (gridRef: RefObject<HTMLDivElement | null>, slots: Slot[], canAdd: boolean, addOver: (user: number, from: number, span: number) => void) => {
  // Cells being taken: a member's, from one slot to another
  const [taking, setTaking] = useState<{ user: number; from: number; to: number; ctrl: boolean } | null>(null);
  const add = (user: number, from: number, to: number) => addOver(user, from, to - from + 1);
  /** Pressed on a cell and drawn over the next ones: the add window over them, once let go */
  const startTaking = (ev: ReactPointerEvent, user: number, at: number) => {
    if (!canAdd || ev.button !== 0 || ev.pointerType === 'touch') return;
    const heads = [...(gridRef.current?.querySelectorAll('.pg-head') || [])].map(h => h.getBoundingClientRect().left);
    let to = at;
    // The day runs right to left: the first column whose left edge is before the pointer
    const onMove = (m: PointerEvent) => {
      const i = heads.findIndex(left => m.clientX >= left);
      const now = i === -1 ? slots.length - 1 : i;
      if (now === to) return;
      to = now;
      setTaking({ user, from: Math.min(at, to), to: Math.max(at, to), ctrl: false });
    };
    const stop = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
    const onCancel = () => { stop(); setTaking(null); };
    // One cell only: its own click adds there
    const onUp = () => {
      stop();
      if (to === at) { setTaking(t => (t?.ctrl ? t : null)); return; }
      setTaking(null);
      window.setTimeout(() => add(user, Math.min(at, to), Math.max(at, to)), 0);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  };
  /** Ctrl and a click: that cell too (the ones between with it); one already taken: up to before it */
  const takeCell = (user: number, i: number) => setTaking(t => {
    if (!t?.ctrl || t.user !== user) return { user, from: i, to: i, ctrl: true };
    if (i < t.from || i > t.to) return { ...t, from: Math.min(t.from, i), to: Math.max(t.to, i) };
    if (t.from === t.to) return null;
    return i === t.from ? { ...t, from: i + 1 } : { ...t, to: i - 1 };
  });
  // Ctrl let go: the add window over the cells taken; Escape, or another window: none any more
  useEffect(() => {
    if (!taking?.ctrl) return;
    const onUp = (e: KeyboardEvent) => {
      if (e.key !== 'Control' && e.key !== 'Meta') return;
      setTaking(null);
      add(taking.user, taking.from, taking.to);
    };
    const onDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setTaking(null); };
    const away = () => setTaking(null);
    window.addEventListener('keyup', onUp);
    window.addEventListener('keydown', onDown);
    window.addEventListener('blur', away);
    return () => { window.removeEventListener('keyup', onUp); window.removeEventListener('keydown', onDown); window.removeEventListener('blur', away); };
  }, [taking]); // eslint-disable-line react-hooks/exhaustive-deps -- on the cells taken only

  // Something being stretched: its new number of slots, shown while dragging its edge
  const [stretch, setStretch] = useState<{ id: number; span: number } | null>(null);
  /** Stretching by the edge (the left one: the day runs right to left) */
  const startStretch = (ev: ReactPointerEvent, item: { id: number; span: number }, start: number, save: (span: number) => void) => {
    ev.preventDefault();
    ev.stopPropagation();
    const box = ((ev.currentTarget as HTMLElement).closest('.pg-entry') as HTMLElement).getBoundingClientRect();
    const unit = box.width / Math.max(1, item.span);
    const max = slots.length - start;
    let span = item.span;
    const onMove = (m: PointerEvent) => {
      span = Math.min(max, Math.max(1, Math.round((box.right - m.clientX) / unit)));
      setStretch({ id: item.id, span });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setStretch(null);
      if (span !== item.span) save(span);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return { taking, startTaking, takeCell, clearTaking: () => setTaking(null), stretch, startStretch };
};
