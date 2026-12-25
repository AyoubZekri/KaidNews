import React, { useState } from 'react';
import { Loader2, Save, StickyNote } from 'lucide-react';
import { SidePanel } from '../../shared/SidePanel';
import type { Coverage } from './coverage_model';

/** The coverage's note («ملاحظة»): late, photos missing, anything to follow — on its own, apart from «تمّت التغطية» */
export const NoteDialog: React.FC<{
  mobile: boolean;
  coverage: Coverage;
  canEdit: boolean;
  onSave: (note: string | null) => Promise<boolean>;
  onClose: () => void;
}> = ({ mobile, coverage, canEdit, onSave, onClose }) => {
  const [note, setNote] = useState(coverage.note || '');
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    const ok = await onSave(note.trim() || null);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <SidePanel
      mobile={mobile}
      sheet
      size="sm"
      layer={3}
      className="cv-note-dlg tsk-add-dlg"
      icon={StickyNote}
      title="ملاحظة"
      onClose={onClose}
      footer={canEdit ? (
        <>
          {!mobile && <button type="button" className="btn-cancel tk-dlg-btn" onClick={onClose}>إلغاء</button>}
          <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={save} disabled={saving}>
            {saving ? <Loader2 size={16} className="tk-spin" /> : <Save size={16} />}حفظ
          </button>
        </>
      ) : undefined}
    >
      {canEdit ? (
        <label className="tk-field">
          <textarea className="tk-input cv-note-input" rows={5} value={note} onChange={e => setNote(e.target.value)} maxLength={2000} autoFocus aria-label="ملاحظة" />
        </label>
      ) : (
        <p className="cv-note-read">{coverage.note || 'لا توجد ملاحظة'}</p>
      )}
    </SidePanel>
  );
};
