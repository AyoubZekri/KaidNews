import { useEffect, useRef, type RefObject } from 'react';
import type { MembersControl } from './useMembersOrder';

/** What scrolls around the cards */
const scrollerOf = (el: HTMLElement): Element => {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return document.scrollingElement || document.documentElement;
};

/**
 * A member drawn up or down among the others (the phone's cards, the grid's side): with the mouse at once, with the
 * finger once held (a long press). They go with it, past each one it crosses; near the screen's top or bottom, the page
 * follows.
 */
export const useMemberDrag = (c: MembersControl, box: RefObject<HTMLDivElement | null>) => {
  const held = useRef<number | null>(null);
  const latest = useRef(c);
  useEffect(() => { latest.current = c; });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let y = 0;
    let timer: number | undefined;
    const place = () => {
      const rows = [...el.querySelectorAll<HTMLElement>('[data-member]')].map(x => ({ id: Number(x.dataset.member), r: x.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top);
      const at = rows.findIndex(x => x.id === held.current);
      if (held.current === null || at === -1) return;
      // Past the farthest one whose middle is crossed: two of them do not keep changing places
      const middle = (r: DOMRect) => r.top + r.height / 2;
      const down = rows.slice(at + 1).filter(x => y > middle(x.r)).pop();
      const up = rows.slice(0, at).find(x => y < middle(x.r));
      if (down) latest.current.moveMember(held.current, down.id, true);
      else if (up) latest.current.moveMember(held.current, up.id, false);
    };
    const follow = () => {
      const step = y < 190 ? -9 : y > window.innerHeight - 170 ? 9 : 0;
      if (!step) return;
      scrollerOf(el).scrollTop += step;
      place();
    };
    const onMove = (e: TouchEvent) => {
      if (held.current === null || !latest.current.canOrder) return;
      // The page itself does not scroll under the finger
      if (e.cancelable) e.preventDefault();
      y = e.touches[0].clientY;
      place();
      if (timer === undefined) timer = window.setInterval(follow, 16);
    };
    const onEnd = () => { held.current = null; window.clearInterval(timer); timer = undefined; };
    // The mouse: pressed on a member, then moved
    let from: { id: number; x: number; y: number } | null = null;
    let moved = false;
    let mine = false;
    const mouseMove = (e: PointerEvent) => {
      if (!from) return;
      if (!moved) {
        if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) return;
        moved = true;
        // Not held before: marked while it is drawn only
        mine = held.current === null;
        held.current = from.id;
        if (mine) latest.current.pickMember(from.id);
        el.classList.add('pg-dragging');
      }
      y = e.clientY;
      place();
      if (timer === undefined) timer = window.setInterval(follow, 16);
    };
    const mouseEnd = () => {
      window.removeEventListener('pointermove', mouseMove);
      window.removeEventListener('pointerup', mouseEnd);
      window.removeEventListener('pointercancel', mouseEnd);
      if (moved) {
        if (mine) latest.current.pickMember(null);
        // The click that ends it opens nothing
        const swallow = (e: MouseEvent) => { e.stopPropagation(); e.preventDefault(); };
        window.addEventListener('click', swallow, { capture: true, once: true });
        window.setTimeout(() => window.removeEventListener('click', swallow, true), 0);
      }
      from = null;
      moved = false;
      el.classList.remove('pg-dragging');
      onEnd();
    };
    const mouseDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !latest.current.canOrder) return;
      const id = Number((e.target as HTMLElement).closest('.pg-member, .pg-team-head')?.closest<HTMLElement>('[data-member]')?.dataset.member);
      if (!id) return;
      from = { id, x: e.clientX, y: e.clientY };
      window.addEventListener('pointermove', mouseMove);
      window.addEventListener('pointerup', mouseEnd);
      window.addEventListener('pointercancel', mouseEnd);
    };
    // Their photo is not dragged by itself
    const noDrag = (e: DragEvent) => { if ((e.target as HTMLElement).closest?.('.pg-member, .pg-team-head')) e.preventDefault(); };
    el.addEventListener('pointerdown', mouseDown);
    el.addEventListener('dragstart', noDrag);
    el.addEventListener('touchmove', onMove, { passive: false });
    // On the window: the card may have changed places under the finger
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      mouseEnd();
      el.removeEventListener('pointerdown', mouseDown);
      el.removeEventListener('dragstart', noDrag);
      el.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [box]);

  /** Held with the finger: the next moves draw them */
  return (id: number) => { held.current = id; };
};
