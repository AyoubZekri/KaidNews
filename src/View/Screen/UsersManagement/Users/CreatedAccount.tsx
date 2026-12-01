import React from 'react';
import { createPortal } from 'react-dom';
import { Copy } from 'lucide-react';
import { showSnackbar } from '../../../../core/functions/Snacpar';
import './Users.css';

/** Shown once after adding a member: the login to hand over */
export const CreatedAccount: React.FC<{ account: { email: string; password: string }; onClose: () => void }> = ({ account, onClose }) => createPortal(
  <div className="ud-overlay" style={{ zIndex: 1300 }} onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="ud-window ud-small" role="dialog" aria-modal="true" dir="rtl">
      <h2 className="ud-created-title">تمت إضافة العضو</h2>
      <p className="ud-muted">معلومات الدخول — سلّمها لصاحب الحساب:</p>
      <dl className="ud-grid one">
        <div><dt>البريد الإلكتروني</dt><dd dir="ltr">{account.email}</dd></div>
        <div><dt>كلمة المرور</dt><dd dir="ltr"><code>{account.password}</code></dd></div>
      </dl>
      <div className="ud-created-actions">
        <button
          type="button" className="ud-link"
          onClick={() => navigator.clipboard?.writeText(`${account.email}\n${account.password}`).then(() => showSnackbar('تم', 'نُسخ إلى الحافظة', '#16a34a')).catch(() => undefined)}
        >
          <Copy size={16} />نسخ
        </button>
        <button type="button" className="ud-edit" onClick={onClose}>تم</button>
      </div>
    </div>
  </div>,
  document.body,
);
