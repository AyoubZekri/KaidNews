import React from 'react';
import { Plus, Edit2, Trash2, Shield } from 'lucide-react';
import { useRolesController } from './RolesController';
import { RoleDialog } from './RoleDialog';
import './Roles.css';

export const Roles: React.FC = () => {
  const controller = useRolesController();

  return (
    <div className="roles-container">
      <div className="roles-header">
        <h1>إدارة الأدوار والصلاحيات</h1>
        <button className="add-role-btn" onClick={controller.openAddDialog}>
          <Plus size={20} />
          إضافة دور جديد
        </button>
      </div>

      <div className="roles-grid">
        {controller.roles.map(role => (
          <div key={role.id} className="role-card">
            <div className="role-card-header">
              <div className="role-title">
                <Shield size={24} className={role.accessLevel === 'full' ? 'icon-full' : 'icon-partial'} />
                <h2>{role.name}</h2>
              </div>
              <div className="role-actions">
                <button className="btn-icon edit" onClick={() => controller.openEditDialog(role)}>
                  <Edit2 size={18} />
                </button>
                <button className="btn-icon delete" onClick={() => controller.handleDeleteRole(role.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <div className="role-card-body">
              <div className="access-level-badge">
                {role.accessLevel === 'full' ? 'صلاحيات كاملة' : 'صلاحيات جزئية'}
              </div>
              
              {role.accessLevel === 'partial' && (
                <div className="permissions-summary">
                  <p><strong>صلاحيات المهام اليومية:</strong></p>
                  <ul>
                    {role.permissions.dailyTasks.view && <li>✔️ عرض المهام</li>}
                    {role.permissions.dailyTasks.add && <li>✔️ إضافة مهمة</li>}
                    {role.permissions.dailyTasks.edit && <li>✔️ تعديل مهمة</li>}
                    {role.permissions.dailyTasks.delete && <li>✔️ حذف مهمة</li>}
                    {role.permissions.dailyTasks.editStatus && <li>✔️ تعديل الحالة</li>}
                    {role.permissions.dailyTasks.addDetails && <li>✔️ إضافة تفاصيل</li>}
                    {role.permissions.dailyTasks.editDetails && <li>✔️ تعديل التفاصيل</li>}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <RoleDialog 
        isOpen={controller.isDialogOpen} 
        onClose={controller.closeDialog} 
        onSave={controller.handleSaveRole} 
        roleToEdit={controller.roleToEdit}
      />
    </div>
  );
};
