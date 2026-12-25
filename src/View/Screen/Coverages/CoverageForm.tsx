import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Save, Loader2, Megaphone, ImagePlus, X, Clock, Type, FileText } from 'lucide-react';
import { ATTACH_ACCEPT, isImage } from './coverage_model';
import { SidePanel } from '../../shared/SidePanel';
import { AppSelect } from '../../shared/FormBits';
import type { CoveragesController } from './useCoverages';

/**
 * A coverage in the cell tapped (new), or one tapped (edit): its picture and its name — its member and its time are
 * the cell's (moved by dragging). The phone has no cells: its time is chosen here. Its state, its note and delete:
 * its long press's menu.
 */
export const CoverageForm: React.FC<{ c: CoveragesController; mobile: boolean }> = ({ c, mobile }) => {
  const d = c.draft!;
  const editing = d.coverage || null;
  const slots = c.range?.slots || [];
  const canEdit = editing ? c.allowed('edit') : c.allowed('add');
  const [title, setTitle] = useState(editing?.title || '');
  const [slotId, setSlotId] = useState(String(d.slot_id));
  const [poster, setPoster] = useState<File | null>(null);
  const [removePoster, setRemovePoster] = useState(false);
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const close = () => c.setDraft(null);

  // The picture shown: the new one chosen, else the coverage's own (unless taken away)
  const preview = useMemo(() => (poster ? URL.createObjectURL(poster) : null), [poster]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const shownPoster = preview || (!removePoster ? editing?.poster : null) || null;
  // A picture shows itself; a file: its icon and its name
  const shownIsImage = poster ? poster.type.startsWith('image/') : isImage(shownPoster);
  const fileName = poster?.name || (shownPoster ? decodeURIComponent(shownPoster.split('/').pop() || '') : '');

  const save = async () => {
    if (!title.trim()) { setMissing(true); return; }
    setSaving(true);
    const ok = await c.save({
      id: editing?.id,
      title: title.trim(),
      // A new one: its cell; the phone: its time chosen here
      ...(editing ? {} : { date: d.date, user_id: d.user_id }),
      ...(!editing || mobile ? { slot_id: Number(slotId) } : {}),
      poster,
      remove_poster: removePoster && !poster,
    });
    setSaving(false);
    if (ok) close();
  };

  return (
    <SidePanel
      mobile={mobile}
      sheet
      size="sm"
      layer={2}
      className="cv-form-dlg tsk-add-dlg"
      icon={Megaphone}
      title={editing ? 'تعديل' : 'تغطية جديدة'}
      onClose={close}
      footer={canEdit ? (
        <div className="cv-form-actions">
          <button type="button" className="tk-btn primary" onClick={save} disabled={saving}>
            {saving ? <Loader2 size={16} className="tk-spin" /> : <Save size={16} />}
            {editing ? 'حفظ' : 'إضافة'}
          </button>
        </div>
      ) : undefined}
    >
      <div className="cv-form">
        <div className="tk-field">
          <span className="tk-label"><ImagePlus size={14} />صورة أو ملف</span>
          {shownPoster ? (
            <div className={`cv-poster-pick ${shownIsImage ? '' : 'file'}`}>
              {shownIsImage ? <img src={shownPoster} alt="" /> : <span className="cv-file-pick"><FileText size={28} /><span dir="ltr">{fileName}</span></span>}
              {canEdit && (
                <div className="cv-poster-actions">
                  <button type="button" onClick={() => fileInput.current?.click()}>تغيير</button>
                  <button type="button" className="danger" onClick={() => { setPoster(null); setRemovePoster(true); }} aria-label="إزالة"><X size={16} /></button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="cv-poster-empty" onClick={() => fileInput.current?.click()} disabled={!canEdit} aria-label="إضافة صورة أو ملف">
              <ImagePlus size={26} />
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept={ATTACH_ACCEPT}
            hidden
            onChange={e => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) { setPoster(f); setRemovePoster(false); }
            }}
          />
        </div>

        <label className={`tk-field ${missing && !title.trim() ? 'tk-missing' : ''}`}>
          <span className="tk-label"><Type size={14} />الاسم</span>
          <input className="tk-input" value={title} onChange={e => setTitle(e.target.value)} maxLength={200} autoFocus={!mobile && !editing} disabled={!canEdit}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); save(); } }} />
        </label>

        {mobile && canEdit && (
          <AppSelect mobile label="الوقت" icon={Clock} value={slotId} options={slots.map(s => ({ value: String(s.id), label: s.start_time }))} onChange={setSlotId} />
        )}
      </div>
    </SidePanel>
  );
};
