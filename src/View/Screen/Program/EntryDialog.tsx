import React, { useState } from 'react';
import { Save, Loader2, Clock, FileText, AlertCircle, CalendarCheck, BellRing, Shapes } from 'lucide-react';
import { TimeBox, EventOffset, StepPicker, split, type Offset } from '../Tasks/parts/TaskForm';
import { NATURE_META, durationText, type TaskNature } from '../Tasks/taskUtils';
import { SidePanel } from '../../shared/SidePanel';
import { AppSelect } from '../../shared/FormBits';
import { placeOf } from './program_model';
import type { ProgramController } from './ProgramController';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';

/** Its alert, from the activity's start: «قبل بداية النشاط بساعة», «عند بداية النشاط» */
const alertText = (minutes: number) => (minutes === 0 ? 'عند بداية النشاط' : `${minutes < 0 ? 'قبل' : 'بعد'} بداية النشاط بـ${durationText(minutes)}`);

/**
 * Add an activity, or edit one: its title, its task's alert (from the activity's start) and nature — the cell tapped
 * gives the member, the day and the time (moved by dragging it, stretched by its edge); its deadline is the end of
 * its last slot. A phone has no dragging: its «من / إلى» are here.
 */
export const EntryDialog: React.FC<{ c: ProgramController; mobile: boolean }> = ({ c, mobile }) => {
  const d = c.draft!;
  const slots = c.week?.slots || [];
  const editing = d.entry;
  const first = editing ? placeOf(editing, slots) : null;
  const [title, setTitle] = useState(editing?.title || '');
  const [from, setFrom] = useState(String(editing?.slot_id ?? d.slot_id ?? slots[0]?.id ?? ''));
  const [alert, setAlert] = useState<Offset>(split(editing?.alert_offset ?? -60));
  const [nature, setNature] = useState<TaskNature>(editing?.nature || 'internal');
  const [missing, setMissing] = useState(false);
  // A new activity: its nature first (a dialog of its own), then its other fields
  const [askNature, setAskNature] = useState(!editing);
  const [saving, setSaving] = useState(false);
  const close = () => c.setDraft(null);

  const fromIndex = Math.max(0, slots.findIndex(s => String(s.id) === from));
  const slotOptions = slots.map(s => ({ value: String(s.id), label: s.start_time }));

  const alertMinutes = Math.round((Number(alert.amount) || 0) * alert.unit) * (alert.before ? -1 : 1);

  const save = async () => {
    if (!title.trim()) { setMissing(true); return; }
    setSaving(true);
    const ok = await c.saveEntry({
      id: editing?.id,
      date: editing?.date || d.date,
      user_id: editing?.user_id ?? d.user_id,
      title: title.trim(),
      alert_offset: alertMinutes,
      nature,
      // The computer: the cell's slot (or the activity's own); the phone: «من / إلى»
      // The computer: the cell's slot (a new one), else its place stays (moved by dragging); the phone: its start
      // chosen here — one slot when new, its length kept when edited
      ...(mobile || !editing
        ? { slot_id: Number(slots[fromIndex].id), span: Math.min(editing ? (first ? first.end - first.start + 1 : 1) : 1, slots.length - fromIndex) }
        : {}),
    });
    setSaving(false);
    if (ok) close();
  };

  if (askNature) {
    return (
      <StepPicker
        className="pg-entry-dlg" mobile={mobile} title="نشاط جديد" question="ما طبيعة المهمة؟" icon={Shapes} step={1} steps={1} value={editing ? nature : undefined}
        options={(Object.keys(NATURE_META) as TaskNature[]).map(n => ({ key: n, label: NATURE_META[n].label, tone: 'nature', icon: NATURE_META[n].icon }))}
        onClose={close}
        onPick={n => { setNature(n as TaskNature); setAskNature(false); }}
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
            autoFocus
            onChange={e => { setTitle(e.target.value); setMissing(false); }}
            onKeyDown={e => { if (e.key === 'Enter') save(); }}
          />
          {missing && <small className="tk-field-error"><AlertCircle size={13} />اكتب عنوان النشاط</small>}
        </label>

        <TimeBox label="التنبيه" icon={BellRing} tone="orange" summary={alertText(alertMinutes)}>
          <EventOffset value={alert} onChange={setAlert} />
        </TimeBox>

        {/* New: the nature chosen (a tap goes back to it); editing: changed here */}
        {!editing ? (
          <div className="tsk-step-sum">
            <button type="button" className="tone-nature" onClick={() => setAskNature(true)} title="تغيير الطبيعة">
              {React.createElement(NATURE_META[nature].icon, { size: 15 })}<span>{NATURE_META[nature].label}</span><em>تغيير</em>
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

        {mobile && (
          <AppSelect mobile label="الوقت" icon={Clock} value={from} options={slotOptions} onChange={setFrom} />
        )}
      </div>
    </SidePanel>
  );
};
