import { useState, useEffect } from 'react';
import { ClipboardList, Users, UsersRound, UserCog, House, CalendarClock, CalendarRange } from 'lucide-react';
import { NAVIGATE_EVENT, PARAMS_EVENT } from '../../../core/functions/router';
import { Approutes } from '../../../core/constant/routes';
import { useAuth } from '../../../core/context/AuthContext';
import { VISIBLE_PAGES } from '../../../core/constant/visiblePages';
import { usePageAllowed } from '../../../core/functions/useCan';
import { Megaphone, FileText, CalendarDays } from 'lucide-react';

/** Switches day / night (sent by the phone's account menu) */
export const TOGGLE_THEME_EVENT = 'kn:toggle-theme';

export interface SubMenuItem {
  name: string;
  label: string;
  route: string;
}

export interface MenuItem {
  name: string;
  icon: any; // Using any for icon as LucideIcon might require more specific imports
  isDropdown: boolean;
  label: string;
  route?: string;
  subItems?: SubMenuItem[];
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

export const useSaidparController = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [activeItem, setActiveItem] = useState('Home');
  const [searchQuery, setSearchQuery] = useState('');
  const { logout } = useAuth();
  // The theme is kept for the next visit
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try { return localStorage.getItem('theme') === 'dark'; } catch { return false; }
  });
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleDropdown = (dropdownName: string) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [dropdownName]: !prev[dropdownName],
    }));
  };

  // The phone pages' app bar opens the menu (KaidNews has no bottom bar)
  useEffect(() => {
    const open = () => setIsMobileOpen(true);
    window.addEventListener('kn:open-menu', open);
    return () => window.removeEventListener('kn:open-menu', open);
  }, []);

  // A page opened by its address (a task's link, OEO's way): '/' the home page, '/tasks' the appointments,
  // '/members?member=ID' a member's details
  useEffect(() => {
    const go = (e: Event) => {
      const to = String((e as CustomEvent<string>).detail || '/');
      const [path, query = ''] = to.split('?');
      const page = path === '/' ? 'Home' : path === '/tasks' ? 'Appointments' : path === '/members' ? 'Members' : path === '/roles' ? 'Roles' : path === '/program' ? 'Program' : null;
      if (!page) return;
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
      setActiveItem(page);
      // The page already open reads its address again (a task to open, a day)
      window.dispatchEvent(new Event(PARAMS_EVENT));
    };
    window.addEventListener(NAVIGATE_EVENT, go);
    return () => window.removeEventListener(NAVIGATE_EVENT, go);
  }, []);

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  // Load initial theme from local storage or system preference if desired
  useEffect(() => {
    // For now, let's just sync it with a basic body class to show the effect
    try { localStorage.setItem('theme', isDarkMode ? 'dark' : 'light'); } catch { /* private window */ }
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // The phone's account menu switches the theme too (it has no top bar)
  useEffect(() => {
    const flip = () => setIsDarkMode(d => !d);
    window.addEventListener(TOGGLE_THEME_EVENT, flip);
    return () => window.removeEventListener(TOGGLE_THEME_EVENT, flip);
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleItemClick = (itemName: string) => {
    setActiveItem(itemName);
    if (isMobileOpen) {
      setIsMobileOpen(false); // Close mobile sidebar on item select
    }
    if (!isOpen) {
      setOpenDropdowns({}); // Close floating menus after selection
    }
  };

  const handleLogout = () => {
    logout();
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const allMenuSections: MenuSection[] = [
    {
      // No title: «المتابعة المركزية» is not shown above these pages
      title: '',
      items: [
        {
          // OEO's home page: the tasks given to the members (or one's own)
          name: 'Home',
          icon: House,
          isDropdown: false,
          label: 'sidebar.home',
        },
        {
          // OEO's appointments: the ones that create tasks (or one's own)
          name: 'Appointments',
          icon: CalendarClock,
          isDropdown: false,
          label: 'sidebar.appointments',
        },
        {
          // «الشبكة البرامجية»: the team's day by time slots, Briefing and Debriefing
          name: 'Program',
          icon: CalendarRange,
          isDropdown: false,
          label: 'sidebar.program',
        },
        {
          name: 'Tasks',
          icon: ClipboardList,
          isDropdown: true,
          label: 'sidebar.tasks',
          route: Approutes.News,
        },
        {
          // The members (OEO's members page)
          name: 'Members',
          icon: UsersRound,
          isDropdown: false,
          label: 'sidebar.members',
        },
        {
          // One page, as OEO's: the roles, each with its members (the users page lives in the role's window)
          name: 'Roles',
          icon: UserCog,
          isDropdown: false,
          label: 'sidebar.users_management',
          route: Approutes.Roles,
        },
        {
          name: 'HR',
          icon: Users,
          isDropdown: false,
          label: 'sidebar.hr',
          route: Approutes.HR,
        },
        {
          name: 'AdsRevenues',
          icon: Megaphone,
          isDropdown: true,
          label: 'sidebar.ads_revenues',
          subItems: [
            {
              name: 'AdsRevenues-AdvertisersContracts',
              label: 'sidebar.advertisers_contracts',
              route: Approutes.AdsRevenues,
            },
            {
              name: 'AdsRevenues-Ads',
              label: 'sidebar.ads',
              route: '/ads',
            }
          ]
        },
        {
          name: 'AdminDocs',
          icon: FileText,
          isDropdown: true,
          label: 'sidebar.admin_docs',
          subItems: [
            {
              name: 'AdminDocs-MissionOrders',
              label: 'sidebar.mission_orders',
              route: Approutes.AdminDocs,
            },
            {
              name: 'AdminDocs-ExitPermits',
              label: 'sidebar.exit_permits',
              route: '/admin-docs/exit-permits',
            },
            {
              name: 'AdminDocs-Correspondences',
              label: 'sidebar.correspondences',
              route: '/admin-docs/correspondences',
            },
            {
              name: 'AdminDocs-Certificates',
              label: 'sidebar.certificates',
              route: '/admin-docs/certificates',
            },
            {
              name: 'AdminDocs-CertificateTemplates',
              label: 'sidebar.certificate_templates',
              route: '/admin-docs/certificate-templates',
            },
            {
              name: 'AdminDocs-Visits',
              label: 'sidebar.visits',
              route: '/admin-docs/visits',
            }
          ]
        },
        {
          name: 'MeetingsGroup',
          icon: CalendarDays,
          isDropdown: true,
          label: 'admin_docs.meeting_group',
          subItems: [
            {
              name: 'Meetings-Meeting',
              label: 'admin_docs.meeting',
              route: '/meetings/meeting',
            },
            {
              name: 'Meetings-Decisions',
              label: 'admin_docs.decisions_tracking',
              route: '/meetings/decisions',
            },
            {
              name: 'Meetings-DamageReports',
              label: 'admin_docs.damage_reports',
              route: '/meetings/damage-reports',
            }
          ]
        },
        {
          name: 'MonitoringPlanning',
          icon: CalendarDays,
          isDropdown: true,
          label: 'sidebar.monitoring_planning',
          subItems: [
            {
              name: 'MonitoringPlanning-Agenda',
              label: 'sidebar.agenda',
              route: '/monitoring-planning/agenda',
            }
          ]
        },
      ]
    },
  ];

  // The pages shown for now (core/constant/visiblePages.ts): the others are hidden, their code kept; «الأعضاء» and
  // «إدارة المستخدمين» only with their permission
  const pageAllowed = usePageAllowed();
  const menuSections: MenuSection[] = allMenuSections
    .map(section => ({ ...section, items: section.items.filter(item => VISIBLE_PAGES.includes(item.name) && pageAllowed(item.name)) }))
    .filter(section => section.items.length > 0);

  return {
    isOpen,
    activeItem,
    searchQuery,
    setSearchQuery,
    isDarkMode,
    toggleTheme,
    handleLogout,
    toggleSidebar,
    handleItemClick,
    menuSections,
    openDropdowns,
    toggleDropdown,
    isMobileOpen,
    toggleMobileSidebar,
  };
};
