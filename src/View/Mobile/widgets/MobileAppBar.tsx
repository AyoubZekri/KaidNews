import React, { useEffect, useState } from 'react';
import { Power, Bell, Sun, Moon, ArrowRight } from 'lucide-react';
import { useMobileBack } from './mobileBack';
import { TOGGLE_THEME_EVENT } from '../../Screen/Saidpar/SaidparController';
import { useAuth } from '../../../core/context/AuthContext';
import { alertsBell, useAlertsBell } from '../../widget/TaskAlerts/alertsBell';
import './MobileAppBar.css';

interface MobileAppBarProps {
  title: string;
  /** Kept for OEO's pages (KaidNews has no alerts yet) */
  showNotificationDot?: boolean;
  /** A back button that goes back inside the page (its own view) */
  onBack?: () => void;
}

/** Kept for the pages that still send it: the phone has no sidebar any more (the pages are in the bottom bar) */
export const OPEN_MENU_EVENT = 'kn:open-menu';

/**
 * Sticky phone app bar (OEO's): the logo, the page's title, and the account (its name, role, and signing out) — the
 * pages themselves are in the bottom bar.
 */
export const MobileAppBar: React.FC<MobileAppBarProps> = ({ title, onBack }) => {
  const { user, logout } = useAuth();
  // Opened from «المزيد»: a back button in place of the logo
  const navBack = useMobileBack();
  const back = onBack ?? navBack;
  // The alerts' bell (OEO's): their number, opens them all
  const { count } = useAlertsBell();
  const [open, setOpen] = useState(false);
  // The theme now (read again each time the menu opens)
  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (!open) return;
    setDark(document.body.classList.contains('dark-mode'));
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const name = user?.fullName || 'المستخدم';
  const roleName = user?.role_name || user?.position || 'مستخدم';
  // The member's photo when there is one (else, or if it fails to load, their initial)
  const [photoFailed, setPhotoFailed] = useState(false);
  const photo = user?.photo && !photoFailed ? user.photo : '';
  const avatar = (big?: boolean) => (
    <span className={`profile-avatar ${big ? 'lg' : ''} ${photo ? 'has-photo' : ''}`}>
      {photo
        ? <img src={photo} alt="" onError={() => setPhotoFailed(true)} />
        : (user?.first_name ? user.first_name.charAt(0) : 'م')}
    </span>
  );

  return (
    // The slot keeps the bar's space in the page; the bar itself is fixed to the screen
    <div className="m-appbar-slot">
      <header className="m-appbar" dir="rtl">
        {back
          ? <button type="button" className="m-appbar-back" onClick={back} aria-label="رجوع" title="رجوع"><ArrowRight size={22} /></button>
          : <img className="m-appbar-logo" src="/icon-192.png" alt="القائد NEWS" style={{ borderRadius: '50%' }} />}
        <h1 className="m-appbar-title">{title}</h1>
        <button type="button" className="m-appbar-bell" onClick={alertsBell.open} aria-label={count ? `التنبيهات: ${count}` : 'التنبيهات'}>
          <Bell size={22} />
          {count > 0 && <span className="m-appbar-count">{count > 99 ? '99+' : count}</span>}
        </button>
        <div className="profile-section m-appbar-account">
          <button type="button" className={`profile-button ${open ? 'open' : ''}`} onClick={() => setOpen(o => !o)} aria-haspopup="menu" aria-expanded={open} aria-label={name}>
            {avatar()}
          </button>
          {open && (
            <>
              <div className="space-menu-backdrop" onClick={() => setOpen(false)} />
              <div className="tb-menu" role="menu">
                <div className="tb-menu-head">
                  {avatar(true)}
                  <span className="tb-menu-who"><strong>{name}</strong><small>{roleName}</small></span>
                </div>
                <div className="tb-menu-list">
                  {/* Day / night: the menu stays open to see the change */}
                  <button type="button" role="menuitem" onClick={() => { window.dispatchEvent(new Event(TOGGLE_THEME_EVENT)); setDark(d => !d); }}>
                    {dark ? <Sun size={20} /> : <Moon size={20} />}<span>{dark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
                  </button>
                  <button type="button" role="menuitem" className="danger" onClick={() => { setOpen(false); logout(); }}>
                    <Power size={20} /><span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>
    </div>
  );
};
