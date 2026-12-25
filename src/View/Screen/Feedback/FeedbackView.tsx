import React, { useState } from 'react';
import { X, Loader2, Send, MessageSquareWarning, Paperclip, Reply } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { authorName, fail, KIND_LABEL, type FeedbackItem } from './feedbackModel';

/** One opened: its text, file and answer. `replying` (the bar's «رد»): the answer is written here. */
export const FeedbackView: React.FC<{ item: FeedbackItem; replying?: boolean; onClose: () => void; onChanged: () => void }> = ({ item, replying, onClose, onChanged }) => {
  const [reply, setReply] = useState(item.reply ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await client.post('/feedback/reply', { id: item.id, reply });
      showSnackbar('تم', 'تم الرد', '#10b981');
      onChanged();
      onClose();
    } catch (e) {
      fail(e, 'تعذر الحفظ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            {replying ? <Reply size={24} className="eq-dialog-icon" /> : <MessageSquareWarning size={24} className="eq-dialog-icon" />}
            <h2>{replying ? 'رد' : KIND_LABEL[item.kind]}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>
        <div className="eq-dialog-body tc-form">
          <div className="fb-meta">
            <span className={`fb-kind ${item.kind}`}>{KIND_LABEL[item.kind]}</span>
            <span className="fb-who">{authorName(item)}</span>
            <span className="fb-date" dir="ltr">{item.created_at}</span>
          </div>
          <p className="fb-body">{item.body}</p>
          {item.attachment && (
            <a className="fb-file" href={item.attachment} target="_blank" rel="noreferrer"><Paperclip size={16} /><span>المرفق</span></a>
          )}
          {replying ? (
            <div className="tc-field">
              <label>الرد</label>
              <textarea className="fb-text" autoFocus value={reply} onChange={e => setReply(e.target.value)} rows={4} maxLength={5000} />
            </div>
          ) : item.reply && (
            <div className="fb-reply">
              <b><Reply size={15} /> الرد{item.replied_by ? ` · ${item.replied_by}` : ''}</b>
              <p>{item.reply}</p>
            </div>
          )}
        </div>
        <div className="eq-dialog-footer">
          <button type="button" className="eq-btn-cancel" onClick={onClose}>{replying ? 'إلغاء' : 'إغلاق'}</button>
          {replying && (
            <button type="button" className="eq-btn-save" disabled={saving} onClick={save}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Send size={18} />}
              إرسال
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
