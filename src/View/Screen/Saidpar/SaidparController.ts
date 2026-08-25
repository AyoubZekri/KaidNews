import { useState, useEffect } from 'react';
import { ClipboardList, Users } from 'lucide-react';
import { Approutes } from '../../../core/constant/routes';
import { Megaphone, FileText, CalendarDays } from 'lucide-react';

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
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleDropdown = (dropdownName: string) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [dropdownName]: !prev[dropdownName],
    }));
  };

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  // Load initial theme from local storage or system preference if desired
  useEffect(() => {
    // For now, let's just sync it with a basic body class to show the effect
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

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

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const menuSections: MenuSection[] = [
    {
      title: 'sidebar.navigation', // You might need a key for this if it's shown, but it says "المتابعة المركزية" originally. Let's say sidebar.dashboard or something? Wait, it's just "المتابعة المركزية". Let's use 'navigation' or omit. Let's add "navigation": "المتابعة المركزية" to locales. But wait, I'll just skip the title or translate it in Saidpar.tsx. Let's use `sidebar.navigation`.
      items: [
        {
          name: 'Tasks',
          icon: ClipboardList,
          isDropdown: true,
          label: 'sidebar.tasks',
          route: Approutes.News,
        },
        {
          name: 'UsersManagement',
          icon: Users,
          isDropdown: true,
          label: 'sidebar.users_management',
          subItems: [
            {
              name: 'Roles',
              label: 'sidebar.roles',
              route: Approutes.Roles,
            },
            {
              name: 'Users',
              label: 'sidebar.users',
              route: Approutes.Users,
            }
          ]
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

  return {
    isOpen,
    activeItem,
    searchQuery,
    setSearchQuery,
    isDarkMode,
    toggleTheme,
    toggleSidebar,
    handleItemClick,
    menuSections,
    openDropdowns,
    toggleDropdown,
    isMobileOpen,
    toggleMobileSidebar,
  };
};
