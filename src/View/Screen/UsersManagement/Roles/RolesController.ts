import { useState } from 'react';

export interface DailyTasksPermissions {
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  editStatus: boolean;
  addDetails: boolean;
  editDetails: boolean;
}

export interface Role {
  id: string;
  name: string;
  accessLevel: 'full' | 'partial';
  permissions: {
    dailyTasks: DailyTasksPermissions;
  };
}

export const defaultPermissions: DailyTasksPermissions = {
  view: true,
  add: true,
  edit: true,
  delete: true,
  editStatus: true,
  addDetails: true,
  editDetails: true,
};

export const emptyPermissions: DailyTasksPermissions = {
  view: false,
  add: false,
  edit: false,
  delete: false,
  editStatus: false,
  addDetails: false,
  editDetails: false,
};

export const useRolesController = () => {
  const [roles, setRoles] = useState<Role[]>([
    {
      id: '1',
      name: 'مدير النظام',
      accessLevel: 'full',
      permissions: { dailyTasks: { ...defaultPermissions } },
    }
  ]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<Role | null>(null);

  const openAddDialog = () => {
    setRoleToEdit(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (role: Role) => {
    setRoleToEdit(role);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setRoleToEdit(null);
  };

  const handleSaveRole = (roleData: Omit<Role, 'id'>) => {
    if (roleToEdit) {
      setRoles(roles.map(r => r.id === roleToEdit.id ? { ...roleData, id: roleToEdit.id } : r));
    } else {
      setRoles([...roles, { ...roleData, id: Date.now().toString() }]);
    }
    closeDialog();
  };

  const handleDeleteRole = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الدور؟')) {
      setRoles(roles.filter(r => r.id !== id));
    }
  };

  return {
    roles,
    isDialogOpen,
    roleToEdit,
    openAddDialog,
    openEditDialog,
    closeDialog,
    handleSaveRole,
    handleDeleteRole,
  };
};
