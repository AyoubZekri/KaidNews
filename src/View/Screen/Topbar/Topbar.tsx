import React, { useState, useRef, useEffect } from 'react';
import { Bell, Globe, ChevronDown, Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './Topbar.css';

interface TopbarProps {
  title: string;
  controller: any;
}

export const Topbar: React.FC<TopbarProps> = ({ title, controller }) => {
  const { t, i18n } = useTranslation();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setLangMenuOpen(false);
  };

  return (
    <header className="topbar-container">
      {/* Title & Mobile Menu */}
      <div className="topbar-right-group">
        <button className="mobile-menu-btn" onClick={controller.toggleMobileSidebar} aria-label={t('topbar.menu')}>
          <Menu size={24} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      {/* Actions */}
      <div className="topbar-actions">
        {/* Language Switcher Dropdown */}
        <div className="lang-dropdown-wrapper" ref={langMenuRef}>
          <button className="lang-toggle" aria-label={t('topbar.language')} onClick={() => setLangMenuOpen(!langMenuOpen)}>
            <Globe size={18} />
            <span>{i18n.language === 'ar' ? 'العربية' : 'English'}</span>
            <ChevronDown size={14} />
          </button>
          
          {langMenuOpen && (
            <div className="lang-dropdown-menu">
              <button 
                className={`lang-option ${i18n.language === 'ar' ? 'active' : ''}`} 
                onClick={() => changeLanguage('ar')}
              >
                العربية
              </button>
              <button 
                className={`lang-option ${i18n.language === 'en' ? 'active' : ''}`} 
                onClick={() => changeLanguage('en')}
              >
                English
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <button className="topbar-icon-btn" aria-label={t('topbar.notifications')}>
          <Bell size={20} />
          <span className="notification-badge"></span>
        </button>

        {/* Profile */}
        <div className="profile-section">
          <div className="profile-avatar">
            {t('topbar.avatar_initial')}
          </div>
          <div className="profile-info">
            <span className="profile-name">{t('topbar.user_name')}</span>
            <span className="profile-role">{t('topbar.admin')}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
