import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { ActionsMenu } from '../ActionsMenu';
import { MobileRowMenu } from '../../Mobile/widgets/MobileRowMenu';
import { useNavigate } from '../../../core/functions/router';
import { useQuickPages } from '../../Mobile/MobileBottomNav/MobileBottomNav';
import './QuickPages.css';

/*
 * «صفحات سريعة»: a button and the pages opened most, in the same menu as the actions' (⋮) — only those the user may
 * open; none, no button. The computer: in the top bar; the phone: floating on the home page.
 */

/** The top bar's, as its other icons */
export const TopbarQuickPages: React.FC<{ onOpen: (page: string) => void }> = ({ onOpen }) => {
  const items = useQuickPages().map(({ name, label, icon, color }) => ({ key: name, label, icon, color, onClick: () => onOpen(name) }));
  return <ActionsMenu label="صفحات سريعة" items={items} trigger={{ className: 'topbar-icon-btn qp-top', content: <LayoutGrid size={22} /> }} />;
};

/** The phone's home page: over its other floating buttons (`above`: how many) */
export const QuickPages: React.FC<{ above: number }> = ({ above }) => {
  const navigate = useNavigate();
  const items = useQuickPages().map(({ name, label, path, icon, color }) => ({ key: name, label, icon, color, onClick: () => navigate(path) }));
  return (
    <MobileRowMenu
      label="صفحات سريعة"
      items={items}
      trigger={{ className: `tk-fab qp-fab n${above}`, content: <LayoutGrid size={22} strokeWidth={2.5} /> }}
    />
  );
};
