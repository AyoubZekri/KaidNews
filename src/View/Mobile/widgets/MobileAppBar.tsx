import React, { useEffect, useState } from 'react';
import { Power } from 'lucide-react';
import { useAuth } from '../../../core/context/AuthContext';
import './MobileAppBar.css';

interface MobileAppBarProps {
  title: string;
  /** Kept for OEO's pages (KaidNews has no alerts yet) */
  showNotificationDot?: boolean;
}

/** Kept for the pages that still send it: the phone has no sidebar any more (the pages are in the bottom bar) */
export const OPEN_MENU_EVENT = 'kn:open-menu';

/**
 * Sticky phone app bar (OEO's): the logo, the page's title, and the account (its name, role, and signing out) — the
 * pages themselves are in the bottom bar.
 */
export const MobileAppBar: React.FC<MobileAppBarProps> = ({ title }) => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const name = user?.fullName || 'المستخدم';
  const roleName = user?.role_name || user?.position || 'مستخدم';
  const avatar = (big?: boolean) => (
    <span
      className={`profile-avatar ${big ? 'lg' : ''}`}
      style={user?.photo ? { backgroundImage: `url(${user.photo})`, backgroundSize: 'cover', backgroundPosition: 'center', color: 'transparent' } : undefined}
    >
      {user?.first_name ? user.first_name.charAt(0) : 'م'}<i className="profile-online" />
    </span>
  );

  return (
    // The slot keeps the bar's space in the page; the bar itself is fixed to the screen
    <div className="m-appbar-slot">
      <header className="m-appbar" dir="rtl">
        <img className="m-appbar-logo" src="/icon-192.png" alt="القائد NEWS" style={{ borderRadius: '50%' }} />
        <h1 className="m-appbar-title">{title}</h1>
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
