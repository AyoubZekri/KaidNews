import React from 'react';
import './ColorLegend.css';

/** What each colour on the home page means: a task's colour is its kind */
const ITEMS = [
  { kind: 'urgent', label: 'عاجلة', hint: 'تنفَّذ فوراً (تومض)' },
  { kind: 'scheduled', label: 'موعد', hint: 'مرتبطة بحدث أو دورية' },
  { kind: 'voice', label: 'تنبيه صوتي', hint: 'رسالة صوتية' },
  { kind: 'normal', label: 'عادية', hint: 'مهمة عادية' },
] as const;

export const ColorLegend: React.FC = () => (
  <div className="tsk-legend" role="note" aria-label="دلالة الألوان">
    <span className="tsk-legend-title">دلالة الألوان:</span>
    {ITEMS.map(i => (
      <span key={i.kind} className="tsk-legend-item" title={i.hint}>
        <i className={`tsk-legend-swatch k-${i.kind}`} aria-hidden="true" />
        {i.label}
      </span>
    ))}
    <span className="tsk-legend-item" title="المنجزة والملغاة">
      <i className="tsk-legend-swatch k-done" aria-hidden="true" />
      منجزة / ملغاة
    </span>
  </div>
);
