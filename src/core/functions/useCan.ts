import { createContext, useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import type { PermissionModule } from '../../View/Screen/UsersManagement/Roles/role_model';

/**
 * Read only: everything inside sees no permission (a management page shown in the personal space,
 * with all its add / edit / delete buttons and dialogs, becomes read only at once).
 */
export const ReadOnlyContext = createContext(false);

/**
 * `can('matches', 'add')` → may the signed-in user do this? Full-access roles can do everything.
 * The action defaults to "view" (opening the page).
 */
/**
 * May the signed-in user open this page? Home, appointments and the program: always (without their permission, only
 * one's own). «الأعضاء» and «إدارة المستخدمين»: only with their permission.
 */
export const usePageAllowed = () => {
  const { permissions, isFullAccess } = useAuth();
  const has = (module: PermissionModule, action = 'view') =>
    isFullAccess || (permissions[module] as unknown as Record<string, boolean> | undefined)?.[action] === true;
  return (page: string) => {
    if (page === 'Members') return has('members');
    // «كلمات المرور»: only with its permission
    if (page === 'Passwords') return has('passwords');
    // «العتاد» and «عمليات العتاد»: only with their permission
    if (page === 'Equipment') return has('equipment');
    if (page === 'EquipmentOperations') return has('equipmentOperations');
    if (page === 'Finance') return has('dashboard');
    if (page === 'TransportCoffee') return has('transportCoffee');
    if (page === 'Payments') return has('payments');
    if (page === 'Funds') return has('funds');
    if (page === 'Debts') return has('debts');
    if (page === 'Reports') return has('reports');
    if (page === 'Ads') return has('ads');
    if (page === 'Bag') return has('bag');
    if (page === 'Honors') return has('honors');
    // «الاستقبال» and «التغطيات»: everyone (without its permission, only the visitors who came for them / the coverages
    // one is given)
    if (page === 'Roles') return has('usersAndRoles') || has('usersAndRoles', 'viewUsers') || has('usersAndRoles', 'viewRoles');
    return true;
  };
};

export const useCan = () => {
  const { permissions, isFullAccess } = useAuth();
  const readOnly = useContext(ReadOnlyContext);
  return (module: PermissionModule, action = 'view') =>
    !readOnly && (isFullAccess || (permissions[module] as unknown as Record<string, boolean> | undefined)?.[action] === true);
};
