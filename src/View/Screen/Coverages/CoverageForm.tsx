import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Save, Loader2, Megaphone, ImagePlus, X, Clock, Type, FileText } from 'lucide-react';
import { ATTACH_ACCEPT, canAttach, isImage } from './coverage_model';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { SidePanel } from '../../shared/SidePanel';
import { AppSelect } from '../../shared/FormBits';
import { placeOf } from '../Program/program_model';
import type { CoveragesController } from './useCoverages';

/** A picture just chosen (not sent yet): its link lives as long as the picture is on the page */
const PickedImage: React.FC<{ file: File }> = ({ file }) => {
  const show = useCallback((img: HTMLImageElement | null) => {
    if (!img) return;
    const url = URL.createObjectURL(file);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={show} alt="" />;
};

/**
 * A coverage in the cell tapped (new), or one tapped (edit): its picture and its name — its member and its time are
 * the cell's (moved by dragging, stretched over more). The phone has no cells: «من / إلى» here. A picture dropped on a
 * cell from the computer: only its name is asked. Its state, its note and delete:
 * its long press's menu.
 */
export const CoverageForm: React.FC<{ c: CoveragesController; mobile: boolean }> = ({ c, mobile }) => {
  const d = c.draft!;
  const editing = d.coverage || null;
  const slots = c.range?.slots || [];
  const canEdit = editing ? c.allowed('edit') : c.allowed('add');
  const [title, setTitle] = useState(editing?.title || '');
  const [slotId, setSlotId] = useState(String(d.slot_id));
  const [length, setLength] = useState(editing?.span ?? d.span ?? 1);
  const [poster, setPoster] = useState<File | null>(d.poster || null);
  const [removePoster, setRemovePoster] = useState(false);
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const close = () => c.setDraft(null);
  // Its slots, within the day: its start changed, its length kept
  const { start } = placeOf({ slot_id: Number(slotId), span: 1 }, slots);
  const span = Math.min(length, Math.max(1, slots.length - start));

  // The picture shown: the new one chosen, else the coverage's own (unless taken away)
  const kept = (!poster && !removePoster && editing?.poster) || null;
  // A picture shows itself; a file: its icon and its name
  const shownIsImage = poster ? poster.type.startsWith('image/') : isImage(kept);
  const fileName = poster?.name || (kept ? decodeURIComponent(kept.split('/').pop() || '') : '');

  // A picture dragged from the computer onto the dialog: taken as the one chosen
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (!canEdit) return;
    const files = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
    const onOver = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      e.dataTransfer!.dropEffect = 'copy';
      setOver(true);
    };
    const onLeave = (e: DragEvent) => { if (!e.relatedTarget) setOver(false); };
    const onDrop = (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      setOver(false);
      const f = e.dataTransfer!.files[0];
      if (!f) return;
      if (!canAttach(f)) { showSnackbar('خطأ', 'صورة أو ملف، 20 ميغا على الأكثر', '#ef4444'); return; }
      setPoster(f);
      setRemovePoster(false);
    };
    window.addEventListener('dragover', onOver, true);
    window.addEventListener('dragleave', onLeave, true);
    window.addEventListener('drop', onDrop, true);
    return () => {
      window.removeEventListener('dragover', onOver, true);
      window.removeEventListener('dragleave', onLeave, true);
      window.removeEventListener('drop', onDrop, true);
    };
  }, [canEdit]);

  const save = async () => {
    if (!title.trim()) { setMissing(true); return; }
    setSaving(true);
    const ok = await c.save({
      id: editing?.id,
      title: title.trim(),
      // A new one: its cell; the phone: its time chosen here
      ...(editing ? {} : { date: d.date, user_id: d.user_id }),
      ...(!editing || mobile ? { slot_id: Number(slotId), span } : {}),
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
      <div className={`cv-form ${over ? 'drop' : ''}`}>
        <div className="tk-field">
          {!d.poster && <span className="tk-label"><ImagePlus size={14} />صورة أو ملف</span>}
          {poster || kept ? (
            <div className={`cv-poster-pick ${shownIsImage ? '' : 'file'}`}>
              {shownIsImage ? (poster ? <PickedImage file={poster} /> : <img src={kept!} alt="" />) : <span className="cv-file-pick"><FileText size={28} /><span dir="ltr">{fileName}</span></span>}
              {canEdit && !d.poster && (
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
          <div className="pg-from-to">
            <AppSelect mobile label="من" icon={Clock} value={slotId} options={slots.map(s => ({ value: String(s.id), label: s.start_time }))} onChange={setSlotId} />
            <AppSelect mobile label="إلى" icon={Clock} value={String(span)} options={slots.slice(start).map((s, i) => ({ value: String(i + 1), label: s.end_time }))} onChange={v => setLength(Number(v))} />
          </div>
        )}
      </div>
    </SidePanel>
  );
};
