import React from 'react';
import { useSaidparController } from './SaidparController';
import { Search, Sun, Moon, PanelRightClose, PanelRightOpen, ChevronDown, ChevronLeft, Circle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './Saidpar.css';

export const Saidpar: React.FC<{ controller: ReturnType<typeof useSaidparController> }> = ({ controller }) => {
  const {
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
  } = controller;

  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div className="mobile-backdrop" onClick={toggleMobileSidebar}></div>
      )}

      <aside className={`saidpar-container open ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Header (Logo + Toggle) */}
        <div className="saidpar-header">
          <div className="saidpar-logo-area">
            <div className="logo-icon">ق</div>
            <span className="saidpar-logo-text">القائد NEWS</span>
          </div>
      </div>

      {/* Menu Sections */}
      <div className="saidpar-scrollable-content">
        {menuSections.map((section, idx) => (
          <div key={idx} className="menu-section">
            <h4 className="section-title">{t(section.title)}</h4>
            <nav className="saidpar-menu">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isDropdownOpen = openDropdowns[item.name];
                const hasSubItems = item.subItems && item.subItems.length > 0;
                const isEffectivelyDropdown = item.isDropdown && hasSubItems;
                
                return (
                  <div key={item.name} className="menu-item-wrapper">
                      <div
                        className={`menu-item ${activeItem === item.name ? 'active' : ''} ${isDropdownOpen ? 'dropdown-open' : ''}`}
                        onClick={() => {
                          if (isEffectivelyDropdown) {
                            toggleDropdown(item.name);
                          } else {
                            handleItemClick(item.name);
                          }
                        }}
                      >
                        <Icon className="menu-icon" size={22} />
                        <span className="menu-label">{t(item.label)}</span>
                        {isEffectivelyDropdown && (
                          <div className="dropdown-icon">
                            {isDropdownOpen ? <ChevronDown size={16} /> : (isRTL ? <ChevronLeft size={16} /> : <ChevronDown size={16} style={{transform: 'rotate(-90deg)'}} />)}
                          </div>
                        )}
                      </div>
                    {isEffectivelyDropdown && isDropdownOpen && (
                      <div className="submenu-container">
                        {item.subItems?.map(subItem => (
                          <div
                            key={subItem.name}
                            className={`sub-menu-item ${activeItem === subItem.name ? 'active' : ''}`}
                            onClick={() => handleItemClick(subItem.name)}
                          >
                            <Circle size={6} className="sub-menu-bullet" />
                            <span>{t(subItem.label)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Bottom Area (Theme Toggle) */}
      <div className="saidpar-footer">
        <div className="theme-toggle-container">
            <>
              <Sun size={18} className={!isDarkMode ? 'active-theme-icon' : 'inactive-theme-icon'} />
              <div className="toggle-switch" onClick={toggleTheme}>
                <div className={`switch-knob ${isDarkMode ? 'dark' : 'light'}`}></div>
              </div>
              <Moon size={18} className={isDarkMode ? 'active-theme-icon' : 'inactive-theme-icon'} />
            </>
        </div>
      </div>
    </aside>
    </>
  );
};
