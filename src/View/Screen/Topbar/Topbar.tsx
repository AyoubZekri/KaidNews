import React, { useEffect, useRef, useState } from 'react';
import { Menu, Sun, Moon, ConciergeBell, Coffee, Power } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/context/AuthContext';
import { VISIBLE_PAGES } from '../../../core/constant/visiblePages';
import { usePageAllowed } from '../../../core/functions/useCan';
import { TOPBAR_SLOT_ID } from '../../widget/TopbarSearch';
import { TopbarQuickPages } from '../../widget/QuickPages/QuickPages';
import './Topbar.css';

/** The pages opened from the bar (each with its permission) */
const BAR_PAGES = [
  { name: 'Reception', icon: ConciergeBell, label: 'sidebar.reception' },
  { name: 'TransportCoffee', icon: Coffee, label: 'sidebar.transport_coffee' },
];

interface TopbarProps {
  title: string;
  controller: any;
}

/** The top bar — OEO's design: the page's search in the middle, the reception, the coffee, theme and the account's menu */
export const Topbar: React.FC<TopbarProps> = ({ title, controller }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const pageAllowed = usePageAllowed();
  const barPages = BAR_PAGES.filter(p => VISIBLE_PAGES.includes(p.name) && pageAllowed(p.name));

  // Its height, for the page's sticky rows to stay under it (it stays at the top while the page scrolls)
  const barRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const set = () => document.documentElement.style.setProperty('--topbar-h', `${bar.offsetHeight}px`);
    set();
    const watch = new ResizeObserver(set);
    watch.observe(bar);
    return () => watch.disconnect();
  }, []);

  // Escape closes the account menu
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const name = user?.fullName || t('topbar.user_name');
  const roleName = user?.role_name || user?.position || 'مستخدم';
  const initial = user?.first_name ? user.first_name.charAt(0) : t('topbar.avatar_initial');
  // The member's photo when there is one (else, or if it fails to load, their initial)
  const [photoFailed, setPhotoFailed] = useState(false);
  const photo = user?.photo && !photoFailed ? user.photo : '';
  const avatar = (big?: boolean) => (
    <span className={`profile-avatar ${big ? 'lg' : ''} ${photo ? 'has-photo' : ''}`}>
      {photo ? <img src={photo} alt="" onError={() => setPhotoFailed(true)} /> : initial}
    </span>
  );
  const run = (action: () => void) => () => { setMenuOpen(false); action(); };

  return (
    <header ref={barRef} className="topbar-container">
      {/* Start (right): the menu button on small screens, then the page's search when it has one */}
      <div className="topbar-right-group">
        <button className="mobile-menu-btn" onClick={controller.toggleMobileSidebar} aria-label={t('topbar.menu')}>
          <Menu size={24} />
        </button>
        {/* On a phone the page title stays in the bar */}
        <h1 className="topbar-title tb-phone-title">{title}</h1>
        <div id={TOPBAR_SLOT_ID} className="topbar-slot" />
      </div>

      {/* End (left): the quick pages, the reception and the coffee, theme, then the account */}
      <div className="topbar-actions">
        <TopbarQuickPages onOpen={controller.handleItemClick} />
        {barPages.map(({ name: page, icon: Icon, label }) => (
          <button
            key={page}
            type="button"
            className={`topbar-icon-btn ${controller.activeItem === page ? 'active' : ''}`}
            onClick={() => controller.handleItemClick(page)}
            aria-label={t(label)}
            title={t(label)}
          >
            <Icon size={22} />
          </button>
        ))}
        <button className="topbar-icon-btn" onClick={controller.toggleTheme} aria-label="Toggle Theme" title={controller.isDarkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}>
          {controller.isDarkMode ? <Moon size={22} /> : <Sun size={22} />}
        </button>

        <div className="profile-section">
          <button
            type="button"
            className={`profile-button ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={name}
          >
            {avatar()}
          </button>

          {menuOpen && (
            <>
              <div className="space-menu-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="tb-menu" role="menu">
                <div className="tb-menu-head">
                  {avatar(true)}
                  <span className="tb-menu-who">
                    <strong>{name}</strong>
                    <small>{roleName}</small>
                  </span>
                </div>
                <div className="tb-menu-list">
                  <button type="button" role="menuitem" className="danger" onClick={run(controller.handleLogout)}>
                    <Power size={20} />
                    <span>{t('sidebar.logout', 'تسجيل الخروج')}</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
