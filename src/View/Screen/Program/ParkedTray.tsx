import React, { useState } from 'react';
import { Archive, ChevronDown, GripVertical, X, Undo2 } from 'lucide-react';
import { typeMeta, type Entry, type Parked } from './program_model';
import { DRAG, PARK_DRAG } from './ProgramGrid';
import type { ProgramController } from './ProgramController';
import { DeleteScopeDialog, type CancelScope } from './DeleteScopeDialog';

/**
 * The cancelled activities, in a frame at the bottom of the page. An activity of the grid dragged into it is
 * cancelled — for this week only (to «weekEnd», the last day of the month's week shown) or for good — and waits
 * there. Dragged back onto a cell of the grid (computer), it comes back there: the member and time it lands on, the
 * day shown (one cancelled for the week: that day only; for good: every week from that day). On a phone, its button
 * puts it back where it was. Thrown away with its ×.
 */
export const ParkedTray: React.FC<{ c: ProgramController; mobile: boolean; weekEnd: string }> = ({ c, mobile, weekEnd }) => {
  const list = c.week?.parked || [];
  const [open, setOpen] = useState(true);
  const [over, setOver] = useState(false);
  const [dropped, setDropped] = useState<Entry | null>(null);
  const canAdd = c.allowed('add');
  const canDelete = c.allowed('delete');
  // The phone has no dragging: the frame only when something is in it
  if (mobile && !list.length) return null;
  const slots = c.week?.slots || [];
  // A phone: back where it was (its member and time still there), on the day shown
  const backable = (p: Parked) => p.user_id && p.slot_id && slots.some(s => s.id === p.slot_id) && (c.week?.members || []).some(m => m.id === p.user_id);

  // An activity of the grid dragged over / dropped in: to be cancelled (its choice: this week or for good)
  const takes = (e: React.DragEvent) => canDelete && e.dataTransfer.types.includes(DRAG);
  const onDragOver = (e: React.DragEvent) => {
    if (!takes(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!over) setOver(true);
  };
  const onDrop = (e: React.DragEvent) => {
    setOver(false);
    if (!takes(e)) return;
    e.preventDefault();
    const entry = c.dayEntries.find(x => x.id === Number(e.dataTransfer.getData(DRAG)));
    if (entry) setDropped(entry);
  };

  return (
    <section
      className={`pg-tray ${mobile ? 'phone' : ''} ${open ? '' : 'closed'} ${over ? 'drop' : ''}`}
      aria-label="الأنشطة الملغاة"
      onDragOver={onDragOver}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
      onDrop={onDrop}
    >
      <button type="button" className="pg-tray-head" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <Archive size={17} />
        <strong>الأنشطة الملغاة</strong>
        {list.length > 0 && <em>{list.length}</em>}
        <ChevronDown size={18} className="pg-tray-caret" />
      </button>
      {open && list.length > 0 && (
        <div className="pg-tray-list">
          {list.map(p => (
            <div
              key={p.id}
              className={`pg-tray-item scope-${p.scope}`}
              draggable={!mobile && canAdd}
              onDragStart={e => { e.dataTransfer.setData(PARK_DRAG, String(p.id)); e.dataTransfer.effectAllowed = 'move'; }}
            >
              {!mobile && canAdd && <GripVertical size={15} className="pg-tray-grip" />}
              <span className="pg-tray-text"><strong>{p.title || typeMeta(p.type).label}</strong>{p.title && p.type !== 'other' && <small>{typeMeta(p.type).label}</small>}</span>
              {mobile && canAdd && backable(p) && (
                <button type="button" className="pg-tray-btn" onClick={() => c.restoreParked(p, { user_id: p.user_id!, slot_id: p.slot_id!, span: p.span })} aria-label="إرجاع إلى الشبكة" title="إرجاع إلى الشبكة">
                  <Undo2 size={16} />
                </button>
              )}
              {canDelete && (
                <button type="button" className="pg-tray-btn del" onClick={() => c.discardParked(p)} aria-label="حذف نهائي" title="حذف نهائي">
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {dropped && (
        <DeleteScopeDialog
          count={1}
          cancel
          onConfirm={async scope => { await c.cancelEntry(dropped, scope as CancelScope, weekEnd); }}
          onClose={() => setDropped(null)}
        />
      )}
    </section>
  );
};
