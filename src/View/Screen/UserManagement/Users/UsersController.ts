import { useState } from 'react';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  password?: string;
}

export const useUsersController = () => {
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      firstName: 'أحمد',
      lastName: 'محمد',
      email: 'ahmed@kaidnews.com',
      roleId: '1',
    }
  ]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const openAddDialog = () => {
    setUserToEdit(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (user: User) => {
    setUserToEdit(user);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setUserToEdit(null);
  };

  const handleSaveUser = (userData: Omit<User, 'id'>) => {
    if (userToEdit) {
      setUsers(users.map(u => u.id === userToEdit.id ? { ...userData, id: userToEdit.id } : u));
    } else {
      setUsers([...users, { ...userData, id: Date.now().toString() }]);
    }
    closeDialog();
  };

  const handleDeleteUser = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  return {
    users,
    isDialogOpen,
    userToEdit,
    openAddDialog,
    openEditDialog,
    closeDialog,
    handleSaveUser,
    handleDeleteUser,
  };
};
