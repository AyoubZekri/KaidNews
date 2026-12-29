import React from 'react';
import { House, CalendarClock, CalendarRange, UsersRound, UserCog, ConciergeBell, LayoutGrid, KeyRound, Megaphone, Package, ArrowLeftRight, Banknote, Wallet, Landmark, BarChart3, PieChart, Coffee, MessageSquareWarning, BadgeDollarSign, BriefcaseBusiness, CalendarOff, Award, Presentation } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { VISIBLE_PAGES } from '../../../core/constant/visiblePages';
import { usePageAllowed } from '../../../core/functions/useCan';
import './MobileBottomNav.css';

type NavPage = { name: string; label: string; icon: LucideIcon; color: string };

/**
 * The phone's pages (a hidden page is not listed), in the sidebar's order (SaidparController): keep both the same.
 * The home page, the reception and the coffee come first: on the computer they are outside the sidebar's list.
 */
const NAV_ITEMS: NavPage[] = [
  { name: 'Home', label: 'الرئيسية', icon: House, color: '#ef4444' },
  { name: 'Reception', label: 'الاستقبال', icon: ConciergeBell, color: '#ef4444' },
  { name: 'TransportCoffee', label: 'النقل والقهوة', icon: Coffee, color: '#b45309' },
  { name: 'Roles', label: 'إدارة المستخدمين', icon: UserCog, color: '#3b82f6' },
  { name: 'Appointments', label: 'المواعيد', icon: CalendarClock, color: '#f97316' },
  { name: 'Members', label: 'الأعضاء', icon: UsersRound, color: '#0ea5e9' },
  { name: 'Finance', label: 'المالية', icon: PieChart, color: '#ea580c' },
  { name: 'Program', label: 'الشبكة البرامجية', icon: CalendarRange, color: '#8b5cf6' },
  { name: 'Coverages', label: 'التغطيات', icon: Megaphone, color: '#f97316' },
  { name: 'Meetings', label: 'الاجتماعات', icon: Presentation, color: '#0d9488' },
  { name: 'Absences', label: 'الغيابات', icon: CalendarOff, color: '#0891b2' },
  { name: 'Ads', label: 'الإشهارات', icon: BadgeDollarSign, color: '#7c3aed' },
  { name: 'Payments', label: 'المصاريف والمدفوعات', icon: Banknote, color: '#16a34a' },
  { name: 'Funds', label: 'الصناديق المالية', icon: Wallet, color: '#0d9488' },
  { name: 'Debts', label: 'الديون', icon: Landmark, color: '#dc2626' },
  { name: 'Reports', label: 'التقارير المالية', icon: BarChart3, color: '#6366f1' },
  { name: 'Equipment', label: 'العتاد', icon: Package, color: '#f59e0b' },
  { name: 'EquipmentOperations', label: 'عمليات العتاد', icon: ArrowLeftRight, color: '#14b8a6' },
  { name: 'Honors', label: 'سجلّ الوفاء والتحفيز', icon: Award, color: '#d97706' },
  { name: 'Bag', label: 'الحقيبة الرقمية', icon: BriefcaseBusiness, color: '#2563eb' },
  { name: 'Passwords', label: 'كلمات المرور', icon: KeyRound, color: '#64748b' },
  { name: 'Feedback', label: 'الانشغالات', icon: MessageSquareWarning, color: '#e11d48' },
];

/** More than this many pages: the others go into «المزيد» */
const MAX_IN_BAR = 5;
/** Who takes the bar's places, first come first («الانشغالات» always has its own): one without the reception or the coffee keeps the appointments and the program */
const BAR_FIRST = ['Home', 'Feedback', 'Reception', 'TransportCoffee', 'Members', 'Appointments', 'Program'];
export const MORE_PAGE = 'More';

/** The pages the user may open: those in the bar, and those in «المزيد» (none when all fit) */
// eslint-disable-next-line react-refresh/only-export-components -- shared with «المزيد»
export const useNavPages = () => {
  const pageAllowed = usePageAllowed();
  const pages = NAV_ITEMS.filter(item => VISIBLE_PAGES.includes(item.name) && pageAllowed(item.name));
  if (pages.length <= MAX_IN_BAR) return { bar: pages, more: [] as NavPage[] };
  const inBar = BAR_FIRST.filter(name => pages.some(p => p.name === name)).slice(0, MAX_IN_BAR);
  return { bar: pages.filter(p => inBar.includes(p.name)), more: pages.filter(p => !inBar.includes(p.name)) };
};

/** «صفحات سريعة» (the home page): these pages in this order, and their addresses (SaidparController) */
const QUICK: [name: string, path: string][] = [
  ['Roles', '/roles'], ['Finance', '/finance'], ['Coverages', '/coverages'],
  ['Program', '/program'], ['Ads', '/ads'], ['Honors', '/honors'],
];

/** The quick pages the user may open */
// eslint-disable-next-line react-refresh/only-export-components -- shared with «صفحات سريعة»
export const useQuickPages = () => {
  const pageAllowed = usePageAllowed();
  return QUICK.filter(([name]) => VISIBLE_PAGES.includes(name) && pageAllowed(name))
    .map(([name, path]) => ({ ...NAV_ITEMS.find(p => p.name === name)!, path }));
};

/** The phone's bottom bar (OEO's): the pages allowed, the one open in red; past five, «المزيد» */
export const MobileBottomNav: React.FC<{ activeItem: string; onNavigate: (name: string) => void }> = ({ activeItem, onNavigate }) => {
  const { bar, more } = useNavPages();
  const items = more.length ? [...bar, { name: MORE_PAGE, label: 'المزيد', icon: LayoutGrid, color: '' }] : bar;
  // «المزيد» stays red on its pages too
  const isActive = (name: string) =>
    activeItem === name || (name === MORE_PAGE && more.some(p => p.name === activeItem));
  return (
  <nav className="mobile-bottom-nav" dir="rtl">
    {items.map(({ name, label, icon: Icon }) => (
      <button
        key={name}
        type="button"
        aria-label={label}
        title={label}
        aria-current={isActive(name) ? 'page' : undefined}
        className={`nav-item ${isActive(name) ? 'active' : ''}`}
        onClick={() => onNavigate(name)}
      >
        <span className="nav-icon-container">
          <Icon size={24} />
        </span>
      </button>
    ))}
  </nav>
  );
};
