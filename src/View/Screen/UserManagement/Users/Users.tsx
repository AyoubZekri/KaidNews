import React from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useUsersController } from './UsersController';
import { UserDialog } from './UserDialog';
import { useRolesController } from '../Roles/RolesController';
import './Users.css';

export const Users: React.FC = () => {
  const {
    users,
    isDialogOpen,
    userToEdit,
    openAddDialog,
    openEditDialog,
    closeDialog,
    handleSaveUser,
    handleDeleteUser,
  } = useUsersController();

  const { roles } = useRolesController();

  const getRoleName = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.name : 'بدون دور';
  };

  return (
    <div className="users-container" style={{ fontFamily: 'var(--sans)' }}>
      <div className="users-header">
        <h1>المستخدمون</h1>
        <button className="add-user-btn" onClick={openAddDialog}>
          <Plus size={20} />
          إضافة مستخدم
        </button>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>المستخدم</th>
              <th>البريد الإلكتروني</th>
              <th>الدور</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="user-name">
                    <div className="user-avatar">
                      {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                    </div>
                    <span>{user.firstName} {user.lastName}</span>
                  </div>
                </td>
                <td>
                  <span className="user-email">{user.email}</span>
                </td>
                <td>
                  <span className="access-level-badge">{getRoleName(user.roleId)}</span>
                </td>
                <td>
                  <div className="user-actions">
                    <button 
                      className="btn-icon edit" 
                      onClick={() => openEditDialog(user)}
                      title="تعديل المستخدم"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      className="btn-icon delete" 
                      onClick={() => handleDeleteUser(user.id)}
                      title="حذف المستخدم"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  لا يوجد مستخدمين حالياً.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <UserDialog
        isOpen={isDialogOpen}
        onClose={closeDialog}
        onSave={handleSaveUser}
        userToEdit={userToEdit}
      />
    </div>
  );
};
