import React, { useState } from 'react';
import { Clock, Plus, Save, Trash2, Loader2 } from 'lucide-react';
import { SidePanel } from '../../shared/SidePanel';
import { PickerField } from '../../shared/PickerField';
import type { Slot } from './program_model';
import type { ProgramController } from './ProgramController';
import '../../shared/kit.css';

type Row = Partial<Slot> & { key: number };

/** The day's slots (the grid's columns): each its start and end only; «إضافة فترة» at the bottom */
export const SlotsDialog: React.FC<{ c: ProgramController; mobile: boolean; onClose: () => void }> = ({ c, mobile, onClose }) => {
  const [rows, setRows] = useState<Row[]>(() => (c.week?.slots || []).map((s, i) => ({ ...s, key: i })));
  const [saving, setSaving] = useState(false);
  const set = (key: number, patch: Partial<Slot>) => setRows(r => r.map(x => (x.key === key ? { ...x, ...patch } : x)));
  // A new slot: from the last one's end, an hour long
  const add = () => setRows(r => {
    const last = r[r.length - 1];
    const start = last?.end_time || '09:00';
    const [h, m] = start.split(':').map(Number);
    const end = `${String(Math.min(23, h + 1)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    return [...r, { key: Date.now(), start_time: start, end_time: end }];
  });

  const save = async () => {
    setSaving(true);
    const ok = await c.saveSlots(rows.map(({ id, start_time, end_time }) => ({ id, start_time, end_time })));
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <SidePanel
      mobile={mobile}
      layer={2}
      size="sm"
      icon={Clock}
      title="فترات اليوم"
      onClose={onClose}
      footer={(
        <>
          {!mobile && <button type="button" className="btn-cancel tk-dlg-btn" onClick={onClose}>إلغاء</button>}
          <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={save} disabled={saving}>
            {saving ? <Loader2 size={17} className="tk-spin" /> : <Save size={17} />}حفظ الفترات
          </button>
        </>
      )}
    >
      <div className="pg-slots">
        <div className="pg-slot-row two head"><span>البداية</span><span>النهاية</span><span /></div>
        {rows.map(r => (
          <div key={r.key} className="pg-slot-row two">
            <PickerField type="time" value={r.start_time || ''} onChange={v => set(r.key, { start_time: v })} aria-label="البداية" />
            <PickerField type="time" value={r.end_time || ''} onChange={v => set(r.key, { end_time: v })} aria-label="النهاية" />
            <button type="button" className="pg-icon-btn danger" onClick={() => setRows(x => x.filter(y => y.key !== r.key))} aria-label="حذف الفترة" title="حذف الفترة"><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className="pg-add-slot" onClick={add}><Plus size={18} />إضافة فترة</button>
      </div>
    </SidePanel>
  );
};
