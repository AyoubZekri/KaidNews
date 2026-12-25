import React, { useRef, useState } from 'react';
import { X, Loader2, Save, MessageSquareWarning, Paperclip, Trash2 } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { fail, KINDS, type FeedbackItem, type FeedbackKind } from './feedbackModel';

/** A new complaint, suggestion or request (or one's own changed): its kind, text, a file (always under one's name) */
export const FeedbackDialog: React.FC<{ editing?: FeedbackItem | null; onClose: () => void; onChanged: () => void }> = ({ editing, onClose, onChanged }) => {
  const [kind, setKind] = useState<FeedbackKind>(editing?.kind ?? 'complaint');
  const [body, setBody] = useState(editing?.body ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const kept = !removeFile && editing?.attachment;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!body.trim()) return;
    setSaving(true);
    try {
      const form = new FormData();
      if (editing) form.append('id', String(editing.id));
      form.append('kind', kind);
      form.append('body', body.trim());
      if (file) form.append('attachment', file);
      else if (removeFile) form.append('remove_attachment', '1');
      // multipart: the client's default (JSON) would drop the file
      await client.post(editing ? '/feedback/update' : '/feedback/create', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      showSnackbar('تم', editing ? 'تم التعديل' : 'تم الإرسال', '#10b981');
      onChanged();
      onClose();
    } catch (err) {
      fail(err, 'تعذر الإرسال');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <MessageSquareWarning size={24} className="eq-dialog-icon" />
            <h2>{editing ? 'تعديل' : 'جديد'}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>
        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <div className="tc-kinds fb-kinds">
              {KINDS.map(k => (
                <button key={k.value} type="button" className={`tc-kind ${kind === k.value ? 'on' : ''}`} onClick={() => setKind(k.value)}>
                  <k.icon size={22} /><span>{k.label}</span>
                </button>
              ))}
            </div>
            <div className="tc-field">
              <label>النص</label>
              <textarea className="fb-text" autoFocus value={body} onChange={e => setBody(e.target.value)} rows={5} maxLength={5000} />
              {tried && !body.trim() && <small className="tc-err">أدخل النص</small>}
            </div>

            <input ref={input} type="file" hidden accept="image/*,application/pdf" onChange={e => { setFile(e.target.files?.[0] || null); e.target.value = ''; }} />
            {file || kept ? (
              <div className="fb-file">
                <Paperclip size={16} /><span>{file ? file.name : 'مرفق'}</span>
                <button type="button" className="tc-icon" onClick={() => { setFile(null); if (editing?.attachment) setRemoveFile(true); }} title="إزالة"><Trash2 size={16} /></button>
              </div>
            ) : (
              <button type="button" className="fb-attach" onClick={() => input.current?.click()}><Paperclip size={16} /> إرفاق صورة أو ملف</button>
            )}

          </div>
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Save size={18} />}
              {editing ? 'حفظ' : 'إرسال'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
