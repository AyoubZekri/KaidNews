import { useState, useEffect } from 'react';
import { Home, Newspaper, Grid, Bookmark, Settings, Search, Sun, Moon, ClipboardList, Users } from 'lucide-react';
import { Approutes } from '../../../core/constant/routes';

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
      title: 'المتابعة المركزية', // NAVIGATION
      items: [
        {
          name: 'Tasks',
          icon: ClipboardList,
          isDropdown: true,
          label: 'المهام اليومية',
          route: Approutes.News,
        },
        {
          name: 'UsersManagement',
          icon: Users,
          isDropdown: true,
          label: 'إدارة المستخدمين',
          subItems: [
            {
              name: 'Roles',
              label: 'الأدوار والصلاحيات',
              route: Approutes.Roles,
            },
            {
              name: 'Users',
              label: 'المستخدمون',
              route: Approutes.Users,
            }
          ]
        },
        {
          name: 'HR',
          icon: Users,
          isDropdown: false,
          label: 'الموارد البشرية',
          route: Approutes.HR,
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
