import React, { useState } from 'react';
import { CalendarDays, Clock, Loader2, Presentation, Save, Type, UserRound } from 'lucide-react';
import { SidePanel } from '../../shared/SidePanel';
import { MembersPicker } from '../../shared/MembersPicker';
import { DateInput } from '../../shared/DateInput';
import { showSnackbar } from '../../../core/functions/Snacpar';
import type { MeetingsController } from './useMeetings';
import type { Meeting } from './meetingModel';

const warn = (text: string) => showSnackbar('خطأ', text, '#ef4444');

/** A meeting: its topic, its day, its hour and its members */
export const MeetingForm: React.FC<{ c: MeetingsController; meeting: Meeting | null; mobile: boolean }> = ({ c, meeting, mobile }) => {
  const [topic, setTopic] = useState(meeting?.topic ?? '');
  const [date, setDate] = useState(meeting?.date ?? '');
  const [time, setTime] = useState(meeting?.time ?? '');
  const [ids, setIds] = useState<string[]>(() => meeting?.members.map(m => String(m.id)) ?? []);
  const [saving, setSaving] = useState(false);

  // One no longer active stays in the meeting they were in
  const people = [...c.members, ...(meeting?.members ?? []).filter(m => !c.members.some(u => u.id === m.id))];

  const save = async () => {
    if (!topic.trim()) return warn('اكتب موضوع الاجتماع');
    if (!date) return warn('اختر التاريخ');
    if (!time) return warn('اختر الوقت');
    if (!ids.length) return warn('اختر الأعضاء');
    setSaving(true);
    try {
      await c.save({ ...(meeting ? { id: meeting.id } : {}), topic: topic.trim(), date, time, member_ids: ids.map(Number) });
    } catch (e) {
      warn((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <SidePanel
      className="pg-entry-dlg tsk-add-dlg hn-dlg"
      mobile={mobile}
      icon={Presentation}
      title={meeting ? 'تعديل الاجتماع' : 'اجتماع جديد'}
      onClose={c.closeForm}
      footer={(
        <>
          {!mobile && <button type="button" className="btn-cancel tk-dlg-btn" onClick={c.closeForm}>إلغاء</button>}
          <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={save} disabled={saving}>
            {saving ? <Loader2 size={17} className="tk-spin" /> : <Save size={17} />}
            {meeting ? 'حفظ التعديلات' : 'تأكيد'}
          </button>
        </>
      )}
    >
      <div className="tk-form calm mt-form">
        <label className="tk-field">
          <span className="tk-label"><Type size={14} />موضوع الاجتماع</span>
          <input className="tk-input" value={topic} maxLength={500} autoFocus={!mobile} onChange={e => setTopic(e.target.value)} />
        </label>
        <div className="mt-when">
          <label className="tk-field">
            <span className="tk-label"><CalendarDays size={14} />التاريخ</span>
            <DateInput type="date" className="tk-input" value={date} onChange={e => setDate(e.target.value)} />
          </label>
          <label className="tk-field">
            <span className="tk-label"><Clock size={14} />الوقت</span>
            <DateInput type="time" className="tk-input" value={time} onChange={e => setTime(e.target.value)} />
          </label>
        </div>
        <MembersPicker label="الأعضاء" icon={UserRound} value={ids} users={people} onChange={setIds} placeholder="اختر الأعضاء" />
      </div>
    </SidePanel>
  );
};
