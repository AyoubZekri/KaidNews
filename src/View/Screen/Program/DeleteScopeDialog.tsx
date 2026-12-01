import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, Loader2, CalendarX, CalendarOff } from 'lucide-react';
import '../../shared/DeleteConfirm.css';

export type DeleteScope = 'one' | 'all';

/**
 * Deleting weekly activities: on this day only (they come back next week), or for good (from this day on; the weeks
 * before are kept). The app's delete card, with the two choices.
 */
export const DeleteScopeDialog: React.FC<{
  count: number;
  onConfirm: (scope: DeleteScope) => Promise<void>;
  onClose: () => void;
}> = ({ count, onConfirm, onClose }) => {
  const [scope, setScope] = useState<DeleteScope>('one');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  const confirm = async () => {
    setBusy(true);
    try { await onConfirm(scope); } finally { onClose(); }
  };

  // Short words: this day only, or for good (from this day on)
  const choices: { value: DeleteScope; icon: typeof CalendarX; title: string }[] = [
    { value: 'one', icon: CalendarX, title: 'هذا اليوم فقط' },
    { value: 'all', icon: CalendarOff, title: 'حذف دائم' },
  ];

  return createPortal(
    <div className="del-dlg-overlay" onMouseDown={() => { if (!busy) onClose(); }}>
      <div className="del-dlg" role="alertdialog" aria-modal="true" aria-label="حذف" onMouseDown={e => e.stopPropagation()}>
        <span className="del-dlg-icon" aria-hidden="true"><Trash2 size={28} /></span>
        <h3>{count === 1 ? 'حذف النشاط؟' : `حذف ${count} أنشطة؟`}</h3>
        <div className="pg-scope" role="radiogroup" aria-label="مدة الحذف">
          {choices.map(ch => (
            <button
              key={ch.value}
              type="button"
              role="radio"
              aria-checked={scope === ch.value}
              className={`pg-scope-opt ${scope === ch.value ? 'on' : ''}`}
              onClick={() => setScope(ch.value)}
              disabled={busy}
            >
              <span className="pg-scope-icon"><ch.icon size={18} /></span>
              <span className="pg-scope-text"><strong>{ch.title}</strong></span>
              <span className="pg-scope-dot" aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="del-dlg-actions">
          <button type="button" className="del-dlg-btn cancel" onClick={onClose} disabled={busy}>إلغاء</button>
          <button type="button" className="del-dlg-btn danger" onClick={confirm} disabled={busy}>
            {busy ? <Loader2 size={17} className="tk-spin" /> : <Trash2 size={17} />}حذف
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
