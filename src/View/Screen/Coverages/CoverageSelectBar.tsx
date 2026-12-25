import React, { useState } from 'react';
import { X, Pencil, Trash2, ArrowLeftRight, StickyNote, Loader2 } from 'lucide-react';
import { confirmDelete } from '../../shared/confirmDelete';
import { editableNow } from '../../../core/functions/editWindow';
import { CoverageStatusDialog } from './CoverageStatusDialog';
import type { CoveragesController } from './useCoverages';

/**
 * The coverages chosen by a long press, as «الشبكة البرامجية»'s bar: how many, and its icons — edit and the note
 * (one only), the state (as the tasks': «منجزة» / «ملغاة»), delete. Each with its permission.
 */
export const CoverageSelectBar: React.FC<{ c: CoveragesController; mobile: boolean }> = ({ c, mobile }) => {
  const [deleting, setDeleting] = useState(false);
  const [statusOf, setStatusOf] = useState<number[] | null>(null);
  const all = c.range?.data || [];
  const chosen = all.filter(x => c.selected.includes(x.id));
  const one = chosen.length === 1 ? chosen[0] : null;
  const canEvaluate = c.allowed('evaluate');
  // Edit and delete: only in the ten minutes after it was added (a leader: always)
  const editable = chosen.every(editableNow);

  const remove = async () => {
    if (!await confirmDelete(one ? 'حذف التغطية؟' : `حذف ${chosen.length} تغطيات؟`, one?.title)) return;
    setDeleting(true);
    for (const x of chosen) await c.remove(x.id);
    setDeleting(false);
    c.clearSelection();
  };
  // The state they all have (the dialog marks it «الحالية»)
  const changing = statusOf ? all.filter(x => statusOf.includes(x.id)) : [];
  const shared = changing.length && changing.every(x => x.status === changing[0].status) ? changing[0].status : null;

  return (
    <>
      {chosen.length > 0 && (
        <div className={`pg-select-bar cv-select-bar ${mobile ? 'phone' : ''}`} role="toolbar" aria-label="التغطيات المحددة">
          <button type="button" className="pg-select-close" onClick={c.clearSelection} aria-label="إلغاء التحديد"><X size={18} /></button>
          {/* How many: from two up, its number only */}
          {!one && <strong className="cv-sel-count" aria-label={`${chosen.length} محددة`}>{chosen.length}</strong>}
          <div className="cv-select-actions">
            {one && editable && c.allowed('edit') && (
              <button type="button" className="cv-sel-btn edit" onClick={() => { c.clearSelection(); c.editCoverage(one); }} title="تعديل" aria-label="تعديل"><Pencil size={18} /></button>
            )}
            {canEvaluate && (
              <button type="button" className="cv-sel-btn status" onClick={() => { setStatusOf(chosen.map(x => x.id)); c.clearSelection(); }} title="تغيير الحالة" aria-label="تغيير الحالة"><ArrowLeftRight size={18} /></button>
            )}
            {one && (canEvaluate || one.note) && (
              <button type="button" className={`cv-sel-btn note ${one.note ? 'on' : ''}`} onClick={() => { c.setNoteId(one.id); c.clearSelection(); }} title="ملاحظة" aria-label="ملاحظة"><StickyNote size={18} /></button>
            )}
            {editable && c.allowed('delete') && (
              <button type="button" className="cv-sel-btn del" onClick={remove} disabled={deleting} title="حذف" aria-label="حذف">
                {deleting ? <Loader2 size={18} className="tk-spin" /> : <Trash2 size={18} />}
              </button>
            )}
          </div>
        </div>
      )}
      {statusOf && changing.length > 0 && (
        <CoverageStatusDialog
          current={shared}
          mobile={mobile}
          onSave={async s => { for (const x of changing) await c.evaluate(x.id, { status: s }); }}
          onClose={() => setStatusOf(null)}
        />
      )}
    </>
  );
};
