import React, { useRef, useState } from 'react';
import { X, Loader2, Send, Save, CalendarOff, Paperclip, Trash2, UserX, UserRound } from 'lucide-react';
import { MembersPicker } from '../../shared/MembersPicker';
import type { PickUser } from '../../shared/FormBits';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { DateInput } from '../../shared/DateInput';
import { fail, today, tomorrow, type Absence } from './absenceModel';

type When = 'day' | 'range';

/**
 * «طلب غياب»: its reason (written), one day (its date) or several (from, to), a proof if wanted (it can be added later
 * too). One's own, changed while not answered yet.
 */
export const AbsenceDialog: React.FC<{ editing?: Absence | null; onClose: () => void; onChanged: () => void }> = ({ editing, onClose, onChanged }) => {
  const [reason, setReason] = useState(editing?.reason ?? '');
  const [when, setWhen] = useState<When>(editing && editing.start_date !== editing.end_date ? 'range' : 'day');
  const [day, setDay] = useState(editing?.start_date ?? today());
  const [from, setFrom] = useState(editing?.start_date ?? today());
  const [to, setTo] = useState(editing && editing.start_date !== editing.end_date ? editing.end_date : tomorrow());
  const [file, setFile] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const kept = !removeFile && editing?.attachment;

  const days = when === 'day' ? [day, day] : [from, to];
  const badRange = when === 'range' && (!from || !to || to < from);
  const noDay = when === 'day' && !day;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!reason.trim() || badRange || noDay) return;
    setSaving(true);
    try {
      const form = new FormData();
      if (editing) form.append('id', String(editing.id));
      form.append('reason', reason.trim());
      form.append('start_date', days[0]);
      form.append('end_date', days[1]);
      if (file) form.append('attachment', file);
      else if (removeFile) form.append('remove_attachment', '1');
      // multipart: the client's default (JSON) would drop the file
      await client.post(editing ? '/absences/update' : '/absences/create', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      showSnackbar('تم', editing ? 'تم التعديل' : 'تم إرسال الطلب', '#10b981');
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
      <div className="eq-dialog-content form-dialog tc-dialog abs-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <CalendarOff size={24} className="eq-dialog-icon" />
            <h2>{editing ? 'تعديل الطلب' : 'طلب غياب'}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>
        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <div className="tc-field">
              <label>السبب</label>
              <textarea className="fb-text" autoFocus value={reason} onChange={e => setReason(e.target.value)} rows={3} maxLength={500} />
              {tried && !reason.trim() && <small className="tc-err">اكتب السبب</small>}
            </div>

            <div className="tc-field">
              <label>المدة</label>
              <div className="abs-when">
                <button type="button" className={when === 'day' ? 'on' : ''} onClick={() => setWhen('day')}>يوم</button>
                <button type="button" className={when === 'range' ? 'on' : ''} onClick={() => setWhen('range')}>عدة أيام</button>
              </div>
              {when === 'day' && (
                <div className="abs-dates one">
                  <label><span>التاريخ</span><DateInput type="date" value={day} onChange={e => setDay(e.target.value)} /></label>
                </div>
              )}
              {when === 'range' && (
                <div className="abs-dates">
                  <label><span>من</span><DateInput type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
                  <label><span>إلى</span><DateInput type="date" value={to} min={from} onChange={e => setTo(e.target.value)} /></label>
                </div>
              )}
              {tried && (badRange || noDay) && <small className="tc-err">{noDay ? 'اختر التاريخ' : 'تاريخ النهاية قبل البداية'}</small>}
            </div>

            <input ref={input} type="file" hidden accept="image/*,application/pdf" onChange={e => { setFile(e.target.files?.[0] || null); e.target.value = ''; }} />
            {file || kept ? (
              <div className="fb-file">
                <Paperclip size={16} /><span>{file ? file.name : 'المبرر'}</span>
                <button type="button" className="tc-icon" onClick={() => { setFile(null); if (editing?.attachment) setRemoveFile(true); }} title="إزالة"><Trash2 size={16} /></button>
              </div>
            ) : (
              <button type="button" className="fb-attach" onClick={() => input.current?.click()}><Paperclip size={16} /> إرفاق مبرر</button>
            )}
          </div>
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : editing ? <Save size={18} /> : <Send size={18} />}
              {editing ? 'حفظ' : 'إرسال'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * «تسجيل غياب»: the day, then the members absent that day (a dropdown); each is recorded unjustified and told.
 */
export const AbsenceRecordDialog: React.FC<{ day?: string; members: PickUser[]; absences: Absence[]; onClose: () => void; onChanged: () => void }> = ({ day: firstDay, members, absences, onClose, onChanged }) => {
  const [chosen, setIds] = useState<string[]>([]);
  const [day, setDay] = useState(firstDay || today());
  // Who is already recorded absent that day: left out
  const taken = new Set(absences.filter(a => a.recorded && a.user && a.start_date <= day && a.end_date >= day).map(a => String(a.user!.id)));
  const free = members.filter(m => !taken.has(String(m.id)));
  const ids = chosen.filter(id => !taken.has(id));
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!ids.length || !day) return;
    setSaving(true);
    try {
      await client.post('/absences/record', { user_ids: ids.map(Number), start_date: day, end_date: day });
      showSnackbar('تم', ids.length > 1 ? `تم تسجيل غياب ${ids.length} أعضاء` : 'تم تسجيل الغياب', '#10b981');
      onChanged();
      onClose();
    } catch (err) {
      fail(err, 'تعذر التسجيل');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog abs-dialog abs-record" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <UserX size={24} className="eq-dialog-icon" />
            <h2>تسجيل غياب</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>
        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <div className="tc-field">
              <label>اليوم</label>
              <DateInput type="date" value={day} onChange={e => setDay(e.target.value)} />
              {tried && !day && <small className="tc-err">اختر التاريخ</small>}
            </div>

            <div className="tc-field">
              <MembersPicker label="الغائبون" icon={UserRound} value={ids} users={free} onChange={setIds} placeholder="اختر الغائبين" />
              {tried && !ids.length && <small className="tc-err">اختر الغائبين</small>}
            </div>
          </div>
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Save size={18} />} تسجيل
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
