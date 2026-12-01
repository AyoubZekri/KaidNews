import React from 'react';
import { Inbox, WifiOff, ServerCrash } from 'lucide-react';
import './StateIcon.css';

const KINDS = {
  empty: { icon: Inbox, label: 'لا توجد بيانات' },
  offline: { icon: WifiOff, label: 'لا يوجد اتصال بالإنترنت' },
  server: { icon: ServerCrash, label: 'خطأ في الخادم' },
} as const;

/** An empty page, no internet or a server error: one picture in the middle (as OEO's) */
export const StateIcon: React.FC<{ small?: boolean; kind?: keyof typeof KINDS; failed?: boolean; className?: string }> = ({ small, kind, failed, className = '' }) => {
  const shown = kind ?? (!navigator.onLine ? 'offline' : failed ? 'server' : 'empty');
  const Icon = KINDS[shown].icon;
  return (
    <div className={`state-icon is-${shown} ${small ? 'small' : ''} ${className}`} role="img" aria-label={KINDS[shown].label}>
      <span className="state-icon-core"><Icon size={small ? 30 : 42} strokeWidth={1.8} /></span>
    </div>
  );
};
