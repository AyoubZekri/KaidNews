import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Loader2 } from 'lucide-react';
import { SidePanel } from '../../shared/SidePanel';
import { STATUS_META } from '../Tasks/taskUtils';
import type { CoverageStatus } from './coverage_model';

/**
 * «تغيير الحالة», as the tasks': in progress («طور الإنجاز»), done («منجزة») or cancelled («ملغاة»), the one they all have marked «الحالية».
 */
export const CoverageStatusDialog: React.FC<{ current: CoverageStatus | null; mobile: boolean; onSave: (s: CoverageStatus) => Promise<void>; onClose: () => void }> = ({ current, mobile, onSave, onClose }) => {
  const [picked, setPicked] = useState<CoverageStatus | null>(null);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (!picked) return;
    setBusy(true);
    await onSave(picked);
    onClose();
  };

  return (
    <SidePanel
      mobile={mobile}
      sheet
      size="sm"
      layer={2}
      icon={ArrowLeftRight}
      title="تغيير الحالة"
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="tk-btn ghost" onClick={onClose} disabled={busy}>إلغاء</button>
          <button type="button" className="tk-btn primary" onClick={confirm} disabled={busy || !picked}>
            {busy ? <Loader2 size={16} className="tk-spin" /> : <CheckCircle2 size={16} />}حفظ
          </button>
        </>
      )}
    >
      <div className="tsk-status-list">
        {(['in_progress', 'done', 'cancelled'] as CoverageStatus[]).map(st => {
          const meta = STATUS_META[st];
          const now = current === st;
          return (
            <button
              key={st}
              type="button"
              className={`tone-${meta.tone} st-${st} ${picked === st ? 'on' : ''}`}
              disabled={now || busy}
              onClick={() => setPicked(st)}
            >
              <span className="tsk-status-icon"><meta.icon size={17} /></span>
              <strong>{meta.label}</strong>
              {now && <em>الحالية</em>}
            </button>
          );
        })}
      </div>
    </SidePanel>
  );
};
