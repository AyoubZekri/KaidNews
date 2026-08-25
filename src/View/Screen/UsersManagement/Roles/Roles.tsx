import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit2, Trash2, Shield } from 'lucide-react';
import { useRolesController } from './RolesController';
import { RoleDialog } from './RoleDialog';
import './Roles.css';

export const Roles: React.FC = () => {
  const controller = useRolesController();
  const { t } = useTranslation();

  return (
    <div className="roles-container">
      <div className="roles-header">
        <h1>{t('roles_permissions.title')}</h1>
        <button className="add-role-btn" onClick={controller.openAddDialog}>
          <Plus size={20} />
          {t('roles_permissions.add_role')}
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
                {role.accessLevel === 'full' ? t('roles_permissions.full_access') : t('roles_permissions.partial_access')}
              </div>
              
              {role.accessLevel === 'partial' && (
                <div className="permissions-summary">
                  <p><strong>{t('roles_permissions.daily_tasks_permissions')}:</strong></p>
                  <ul>
                    {role.permissions.dailyTasks.view && <li>✔️ {t('roles_permissions.view_tasks')}</li>}
                    {role.permissions.dailyTasks.add && <li>✔️ {t('roles_permissions.add_task')}</li>}
                    {role.permissions.dailyTasks.edit && <li>✔️ {t('roles_permissions.edit_task')}</li>}
                    {role.permissions.dailyTasks.delete && <li>✔️ {t('roles_permissions.delete_task')}</li>}
                    {role.permissions.dailyTasks.editStatus && <li>✔️ {t('roles_permissions.edit_status')}</li>}
                    {role.permissions.dailyTasks.addDetails && <li>✔️ {t('roles_permissions.add_details')}</li>}
                    {role.permissions.dailyTasks.editDetails && <li>✔️ {t('roles_permissions.edit_details')}</li>}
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
