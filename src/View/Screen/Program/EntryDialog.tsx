import React, { useState } from 'react';
import { Save, Loader2, Clock, FileText, AlertCircle, CalendarCheck, BellRing, Shapes, UserRound, Tag } from 'lucide-react';
import { TimeBox, EventOffset, StepPicker, split, type Offset } from '../Tasks/parts/TaskForm';
import { NATURE_META, durationText, type TaskNature } from '../Tasks/taskUtils';
import { SidePanel } from '../../shared/SidePanel';
import { AppSelect } from '../../shared/FormBits';
import { natureOf, placeOf, typeMeta, TYPE_META, TYPES, type ActivityType } from './program_model';
import type { ProgramController } from './ProgramController';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';

/** Its alert, from the activity's start: «قبل بداية النشاط بساعة», «عند بداية النشاط» */
const alertText = (minutes: number) => (minutes === 0 ? 'عند بداية النشاط' : `${minutes < 0 ? 'قبل' : 'بعد'} بداية النشاط بـ${durationText(minutes)}`);

/**
 * Add an activity, or edit one: its type (تصوير، مونتاج، نشر…) and its title (optional), its task's alert (from the activity's start) — its nature follows its type — the cell tapped
 * gives the member, the day and the time. Over several slots it is one activity: on a computer the cells taken with the
 * mouse (or its edge stretched), on a phone «من / إلى» here; its deadline is the end of its last slot. Editing: given to another member too.
 */
export const EntryDialog: React.FC<{ c: ProgramController; mobile: boolean }> = ({ c, mobile }) => {
  const d = c.draft!;
  const slots = c.week?.slots || [];
  const editing = d.entry;
  const first = editing ? placeOf(editing, slots) : null;
  const [title, setTitle] = useState(editing?.title || '');
  const [from, setFrom] = useState(String(editing?.slot_id ?? d.slot_id ?? slots[0]?.id ?? ''));
  const [length, setLength] = useState(first ? first.end - first.start + 1 : d.span ?? 1);
  const [member, setMember] = useState(String(editing?.user_id ?? d.user_id ?? ''));
  const [alert, setAlert] = useState<Offset>(split(editing?.alert_offset ?? -60));
  const [nature, setNature] = useState<TaskNature>(editing?.nature || 'internal');
  // Its type (one written without it may stay so: named by its title)
  const [type, setType] = useState<ActivityType | ''>(editing && editing.type !== 'other' ? editing.type : '');
  const [missing, setMissing] = useState(false);
  // A new activity: its type first (a dialog of its own), then its other fields
  const [askType, setAskType] = useState(!editing);
  /** The type chosen: its nature with it */
  const pickType = (t: string) => { setType(t as ActivityType); setNature(natureOf(t as ActivityType)); setMissing(false); };
  const [saving, setSaving] = useState(false);
  const close = () => c.setDraft(null);

  const fromIndex = Math.max(0, slots.findIndex(s => String(s.id) === from));
  // Its slots, within the day: its start changed, its length kept
  const span = Math.min(length, Math.max(1, slots.length - fromIndex));
  const slotOptions = slots.map(s => ({ value: String(s.id), label: s.start_time }));
  const endOptions = slots.slice(fromIndex).map((s, i) => ({ value: String(i + 1), label: s.end_time }));
  const memberOptions = (c.week?.members || []).map(m => ({ value: String(m.id), label: m.name }));
  // Only what was changed: an activity's place stays as it is otherwise
  const placed = !editing || !first || fromIndex !== first.start || span !== first.end - first.start + 1;

  const alertMinutes = Math.round((Number(alert.amount) || 0) * alert.unit) * (alert.before ? -1 : 1);

  const save = async () => {
    if (!title.trim() && !type) { setMissing(true); return; }
    setSaving(true);
    const ok = await c.saveEntry({
      id: editing?.id,
      date: editing?.date || d.date,
      user_id: Number(member) || undefined,
      title: title.trim() || null,
      ...(type ? { type } : {}),
      alert_offset: alertMinutes,
      nature,
      ...(placed ? { slot_id: Number(slots[fromIndex].id), span } : {}),
    });
    setSaving(false);
    if (ok) close();
  };

  if (askType) {
    return (
      <StepPicker
        className="pg-entry-dlg pg-type-dlg" mobile={mobile} title="نشاط جديد" question="ما نوع النشاط؟" icon={Tag} step={1} steps={1} value={type || undefined}
        options={TYPES.map(t => ({ key: t, label: TYPE_META[t].label, tone: TYPE_META[t].tone, icon: TYPE_META[t].icon }))}
        onClose={close}
        onPick={t => { pickType(t); setAskType(false); }}
      />
    );
  }

  return (
    <SidePanel
      mobile={mobile}
      sheet
      size="sm"
      className="pg-entry-dlg"
      layer={2}
      icon={CalendarCheck}
      title={editing ? 'تعديل النشاط' : 'نشاط جديد'}
      onClose={close}
      footer={(
        <>
          {!mobile && <button type="button" className="btn-cancel tk-dlg-btn" onClick={close}>إلغاء</button>}
          {(editing ? c.allowed('edit') : c.allowed('add')) && (
            <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={save} disabled={saving}>
              {saving ? <Loader2 size={17} className="tk-spin" /> : <Save size={17} />}
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          )}
        </>
      )}
    >
      <div className={`tk-form calm ${mobile ? 'phone' : ''}`}>
        <label className={`tk-field ${missing ? 'tk-missing' : ''}`}>
          <span className="tk-label"><FileText size={14} />عنوان النشاط</span>
          <input
            className="tk-input"
            value={title}
            maxLength={150}
            autoFocus={!mobile}
            onChange={e => { setTitle(e.target.value); setMissing(false); }}
            onKeyDown={e => { if (e.key === 'Enter') save(); }}
          />
          {missing && <small className="tk-field-error"><AlertCircle size={13} />اكتب عنوان النشاط</small>}
        </label>

        {editing && (
          <AppSelect mobile={mobile} label="النوع" icon={Tag} value={type} options={TYPES.map(t => ({ value: t as string, label: TYPE_META[t].label }))} onChange={pickType} placeholder="اختر النوع" />
        )}

        {editing && memberOptions.length > 1 && (
          <AppSelect mobile={mobile} label="العضو" icon={UserRound} value={member} options={memberOptions} onChange={setMember} />
        )}

        {mobile && (
          <div className="pg-from-to">
            <AppSelect mobile={mobile} label="من" icon={Clock} value={from} options={slotOptions} onChange={setFrom} />
            <AppSelect mobile={mobile} label="إلى" icon={Clock} value={String(span)} options={endOptions} onChange={v => setLength(Number(v))} />
          </div>
        )}

        <TimeBox label="التنبيه" icon={BellRing} tone="orange" summary={alertText(alertMinutes)}>
          <EventOffset value={alert} onChange={setAlert} />
        </TimeBox>

        {/* New: the type chosen (a tap goes back to it), the nature following it; editing: the nature can be changed here */}
        {!editing ? type && (
          <div className="tsk-step-sum">
            <button type="button" className={`pg-type-chip pg-tone-${typeMeta(type).tone}`} onClick={() => setAskType(true)} title="تغيير النوع">
              {React.createElement(typeMeta(type).icon, { size: 15 })}<span>{typeMeta(type).label}</span><em>تغيير</em>
            </button>
          </div>
        ) : <div className="tk-field">
          <span className="tk-label"><Shapes size={14} />طبيعة المهمة</span>
          <div className="tk-seg three tsk-nature">
            {(Object.keys(NATURE_META) as TaskNature[]).map(n => {
              const meta = NATURE_META[n];
              return <button key={n} type="button" className={nature === n ? 'on' : ''} onClick={() => setNature(n)}><meta.icon size={15} />{meta.label}</button>;
            })}
          </div>
        </div>}
      </div>
    </SidePanel>
  );
};
