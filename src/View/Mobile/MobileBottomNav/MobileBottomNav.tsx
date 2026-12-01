import React from 'react';
import { House, CalendarClock, CalendarRange, UsersRound, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { VISIBLE_PAGES } from '../../../core/constant/visiblePages';
import './MobileBottomNav.css';

/** The bar's pages: the five pages shown (a hidden page is not listed) — the phone has no sidebar */
const NAV_ITEMS: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'Home', label: 'الرئيسية', icon: House },
  { name: 'Appointments', label: 'المواعيد', icon: CalendarClock },
  { name: 'Program', label: 'الشبكة البرامجية', icon: CalendarRange },
  { name: 'Members', label: 'الأعضاء', icon: UsersRound },
  { name: 'Roles', label: 'إدارة المستخدمين', icon: Users },
];

/** The phone's bottom bar (OEO's): every page, the one open in red */
export const MobileBottomNav: React.FC<{ activeItem: string; onNavigate: (name: string) => void }> = ({ activeItem, onNavigate }) => (
  <nav className="mobile-bottom-nav" dir="rtl">
    {NAV_ITEMS.filter(item => VISIBLE_PAGES.includes(item.name)).map(({ name, label, icon: Icon }) => (
      <button
        key={name}
        type="button"
        aria-label={label}
        title={label}
        aria-current={activeItem === name ? 'page' : undefined}
        className={`nav-item ${activeItem === name ? 'active' : ''}`}
        onClick={() => onNavigate(name)}
      >
        <span className="nav-icon-container">
          <Icon size={24} />
        </span>
      </button>
    ))}
  </nav>
);
