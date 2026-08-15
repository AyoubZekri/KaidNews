import React from 'react';
import { useSaidparController } from './SaidparController';
import { Search, Sun, Moon, PanelRightClose, PanelRightOpen, ChevronDown, ChevronLeft, Circle } from 'lucide-react';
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

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div className="mobile-backdrop" onClick={toggleMobileSidebar}></div>
      )}

      <aside className={`saidpar-container ${isOpen ? 'open' : 'closed'} ${isMobileOpen ? 'mobile-open' : ''}`} dir="rtl">
        {/* Header (Logo + Toggle) */}
        <div className="saidpar-header">
          {isOpen && (
          <div className="saidpar-logo-area">
            <div className="logo-icon">ق</div>
            <span className="saidpar-logo-text">القائد NEWS</span>
          </div>
        )}
        <button onClick={toggleSidebar} className="toggle-btn" aria-label="Toggle Sidebar">
          {isOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
        </button>
      </div>

      {/* Menu Sections */}
      <div className="saidpar-scrollable-content">
        {menuSections.map((section, idx) => (
          <div key={idx} className="menu-section">
            {isOpen && <h4 className="section-title">{section.title}</h4>}
            {(!isOpen) && <div className="section-divider"></div>}

            <nav className="saidpar-menu">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isDropdownOpen = openDropdowns[item.name];
                const hasSubItems = item.subItems && item.subItems.length > 0;
                const isEffectivelyDropdown = item.isDropdown && hasSubItems;
                
                return (
                  <div key={item.name} className="menu-item-wrapper">
                    <div
                      className={`menu-item ${isEffectivelyDropdown ? 'dropdown-parent' : ''} ${(!isEffectivelyDropdown && activeItem === item.name) ? 'active' : ''}`}
                      onClick={() => isEffectivelyDropdown ? toggleDropdown(item.name) : handleItemClick(item.name)}
                      title={!isOpen ? item.label : undefined}
                    >
                      <Icon size={20} className="item-icon" />
                      {isOpen && (
                        <>
                          <span className="menu-label">{item.label}</span>
                          {isEffectivelyDropdown && (
                            isDropdownOpen ? <ChevronDown size={16} className="dropdown-icon" /> : <ChevronLeft size={16} className="dropdown-icon" />
                          )}
                        </>
                      )}
                    </div>
                    {isEffectivelyDropdown && (isDropdownOpen || !isOpen) && (
                      <div className={`submenu-container ${(!isOpen && isDropdownOpen) ? 'force-open' : ''}`}>
                        {item.subItems?.map((sub: any) => (
                          <div 
                            key={sub.name}
                            className={`submenu-item ${activeItem === sub.name ? 'active' : ''}`}
                            onClick={() => handleItemClick(sub.name)}
                          >
                            <Circle size={8} className="submenu-dot" />
                            <span className="submenu-label">{sub.label}</span>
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
          {isOpen ? (
            <>
              <Sun size={18} className={!isDarkMode ? 'active-theme-icon' : 'inactive-theme-icon'} />
              <div className="toggle-switch" onClick={toggleTheme}>
                <div className={`switch-knob ${isDarkMode ? 'dark' : 'light'}`}></div>
              </div>
              <Moon size={18} className={isDarkMode ? 'active-theme-icon' : 'inactive-theme-icon'} />
            </>
          ) : (
            <button onClick={toggleTheme} className="toggle-btn-small" aria-label="Toggle Theme">
              {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};
