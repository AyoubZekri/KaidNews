import React, { useRef, useState } from 'react';
import { BriefcaseBusiness, Loader2, Paperclip, Save, Trash2, X } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { fail } from '../Ads/adsModel';
import { ACCEPT, MAX_BYTES, TYPES, typeOf, webLink, type BagItem, type BagType } from './bagModel';
import '../Feedback/Feedback.css';

/** The second window: a title, then the document's file, the link or the note's text (the type stays) */
export const BagDialog: React.FC<{ editing?: BagItem | null; type?: BagType; onClose: () => void; onChanged: () => void }> = ({ editing, type: given, onClose, onChanged }) => {
  const type: BagType = editing?.type ?? given ?? 'document';
  const [title, setTitle] = useState(editing?.title ?? '');
  const [link, setLink] = useState(editing?.link ?? '');
  const [body, setBody] = useState(editing?.body ?? '');
  const [file, setFile] = useState<File | null>(null);
  // The file it already has, until another is attached in its place
  const [kept, setKept] = useState(editing?.file_name ?? '');
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const t = typeOf(type);

  const error = type === 'link' ? (!link.trim() ? 'أدخل الرابط' : !webLink(link) ? 'الرابط غير صحيح' : '')
    : type === 'note' ? (!body.trim() ? 'اكتب النص' : '')
      : file ? (file.size > MAX_BYTES ? 'الملف أكبر من 10 ميغا' : '') : kept ? '' : 'أرفق الوثيقة';

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!title.trim() || error || saving) return;
    setSaving(true);
    try {
      const form = new FormData();
      if (editing) form.append('id', String(editing.id));
      else form.append('type', type);
      form.append('title', title.trim());
      if (type === 'link') form.append('link', webLink(link));
      else if (type === 'note') form.append('body', body.trim());
      else if (file) form.append('file', file);
      // multipart: the client's default (JSON) would drop the file
      await client.post(editing ? '/bag/update' : '/bag/create', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      showSnackbar('تم', editing ? 'تم التعديل' : 'تمت الإضافة', '#10b981');
      onChanged();
      onClose();
    } catch (err) {
      fail(err, 'تعذر الحفظ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <t.icon size={24} className="eq-dialog-icon" />
            <h2>{editing ? 'تعديل' : 'إضافة'} {t.label}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
        </div>
        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <div className="tc-field">
              <label htmlFor="bag-title">العنوان</label>
              <input id="bag-title" value={title} onChange={e => setTitle(e.target.value)} maxLength={200} autoFocus />
              {tried && !title.trim() && <small className="tc-err">أدخل العنوان</small>}
            </div>

            <div className="tc-field">
              {type === 'link' && (
                <>
                  <label htmlFor="bag-link">الرابط</label>
                  <input id="bag-link" type="url" inputMode="url" dir="ltr" value={link} onChange={e => setLink(e.target.value)} maxLength={2000} placeholder="https://" />
                </>
              )}
              {type === 'note' && (
                <>
                  <label htmlFor="bag-body">النص</label>
                  <textarea id="bag-body" className="bag-text" rows={7} value={body} onChange={e => setBody(e.target.value)} maxLength={50000} />
                </>
              )}
              {type === 'document' && (
                <>
                  <label>الوثيقة</label>
                  <input ref={input} type="file" hidden accept={ACCEPT} onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); e.target.value = ''; }} />
                  {file || kept ? (
                    <div className="fb-file">
                      <Paperclip size={16} /><span>{file ? file.name : kept}</span>
                      <button type="button" className="tc-icon" onClick={() => { if (file) setFile(null); else setKept(''); }} aria-label="إزالة" title="إزالة"><Trash2 size={16} /></button>
                    </div>
                  ) : (
                    <button type="button" className="fb-attach" onClick={() => input.current?.click()}><Paperclip size={16} /> إرفاق وثيقة</button>
                  )}
                </>
              )}
              {tried && error && <small className="tc-err">{error}</small>}
            </div>
          </div>
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Save size={18} />}
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/** The first window: a document, a link or a note; its form opens next */
export const BagTypePicker: React.FC<{ onPick: (t: BagType) => void; onClose: () => void }> = ({ onPick, onClose }) => (
  <div className="eq-dialog-overlay" onClick={onClose}>
    <div className="eq-dialog-content form-dialog tc-dialog ad-pick-dialog" onClick={e => e.stopPropagation()}>
      <div className="eq-dialog-header">
        <div className="eq-dialog-title-wrapper">
          <BriefcaseBusiness size={24} className="eq-dialog-icon" />
          <h2>إضافة إلى الحقيبة</h2>
        </div>
        <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
      </div>
      <div className="eq-dialog-body">
        <div className="ad-pick bag-pick">
          {TYPES.map(t => (
            <button key={t.value} type="button" className="ad-pick-opt" onClick={() => onPick(t.value)}>
              <span className={`ad-pick-icon bag-ico ${t.value}`}><t.icon size={28} /></span>
              <strong>{t.label}</strong>
            </button>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/** A note read whole */
export const BagNote: React.FC<{ b: BagItem; onClose: () => void }> = ({ b, onClose }) => {
  const t = typeOf(b.type);
  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <t.icon size={24} className="eq-dialog-icon" />
            <h2>{b.title}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
        </div>
        <div className="eq-dialog-body tc-form"><p className="bag-body" dir="auto">{b.body}</p></div>
      </div>
    </div>
  );
};
