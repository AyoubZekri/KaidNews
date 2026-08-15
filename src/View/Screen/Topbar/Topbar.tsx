import React from 'react';
import { Bell, Globe, ChevronDown, Menu } from 'lucide-react';
import './Topbar.css';

interface TopbarProps {
  title: string;
  controller: any;
}

export const Topbar: React.FC<TopbarProps> = ({ title, controller }) => {
  return (
    <header className="topbar-container" dir="rtl">
      {/* Title & Mobile Menu */}
      <div className="topbar-right-group">
        <button className="mobile-menu-btn" onClick={controller.toggleMobileSidebar} aria-label="القائمة">
          <Menu size={24} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      {/* Actions */}
      <div className="topbar-actions">
        {/* Language Switcher */}
        <button className="lang-toggle" aria-label="تغيير اللغة">
          <Globe size={18} />
          <span>عربي</span>
        </button>

        {/* Notifications */}
        <button className="topbar-icon-btn" aria-label="الإشعارات">
          <Bell size={20} />
          <span className="notification-badge"></span>
        </button>

        {/* Profile */}
        <div className="profile-section">
          <div className="profile-avatar">
            ق
          </div>
          <div className="profile-info">
            <span className="profile-name">القائد</span>
            <span className="profile-role">مدير النظام</span>
          </div>
        </div>
      </div>
    </header>
  );
};
