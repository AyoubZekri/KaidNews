import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, ShieldAlert, ShieldCheck } from 'lucide-react';
import { CustomInput } from '../../../widget/CustomInput';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import { type Role, type DailyTasksPermissions, defaultPermissions, emptyPermissions } from './RolesController';
import './Roles.css';

interface RoleDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (role: Omit<Role, 'id'>) => void;
  roleToEdit?: Role | null;
}

export const RoleDialog: React.FC<RoleDialogProps> = ({ isOpen, onClose, onSave, roleToEdit }) => {
  const [name, setName] = useState('');
  const [accessLevel, setAccessLevel] = useState<'full' | 'partial'>('full');
  const [dailyTasksPerms, setDailyTasksPerms] = useState<DailyTasksPermissions>({ ...defaultPermissions });
  const [hasTasksAccess, setHasTasksAccess] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (isOpen) {
      if (roleToEdit) {
        setName(roleToEdit.name);
        setAccessLevel(roleToEdit.accessLevel);
        setDailyTasksPerms({ ...roleToEdit.permissions.dailyTasks });
        const hasAccess = Object.values(roleToEdit.permissions.dailyTasks).some(val => val === true);
        setHasTasksAccess(hasAccess);
      } else {
        setName('');
        setAccessLevel('full');
        setDailyTasksPerms({ ...defaultPermissions });
        setHasTasksAccess(true);
      }
    }
  }, [isOpen, roleToEdit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      accessLevel,
      permissions: {
        dailyTasks: accessLevel === 'full' ? { ...defaultPermissions } : dailyTasksPerms
      }
    });
  };

  const handlePermChange = (key: keyof DailyTasksPermissions) => {
    setDailyTasksPerms(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="task-dialog-overlay" onClick={onClose}>
      <div className="task-dialog role-dialog" style={{ fontFamily: 'var(--sans)' }} onClick={(e) => e.stopPropagation()}>
        <div className="task-dialog-header">
          <h2>{roleToEdit ? t('roles_permissions.edit_permissions') : t('roles_permissions.add_role')}</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="task-form">
          <CustomInput 
            label={t('roles_permissions.role_name')} 
            required 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder={t('roles_permissions.role_name')} 
          />

          <div className="form-row">
            <CustomDropdown<'full' | 'partial'>
              label={t('roles_permissions.access_level')}
              value={accessLevel}
              options={[
                { value: 'full', label: t('roles_permissions.full_access'), icon: <ShieldCheck size={16} color="#10B981" /> },
                { value: 'partial', label: t('roles_permissions.partial_access'), icon: <ShieldAlert size={16} color="#F59E0B" /> },
              ]}
              onChange={(val) => setAccessLevel(val)}
            />
          </div>

          {accessLevel === 'partial' && (
            <div className="permissions-matrix">
              
              <label 
                className="permissions-title checkbox-label" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px', 
                  cursor: 'pointer', 
                  margin: '0', 
                  fontSize: '1.1rem', 
                  color: 'var(--text-color, #111827)', 
                  fontWeight: 'bold',
                  paddingBottom: hasTasksAccess ? '12px' : '0',
                  borderBottom: hasTasksAccess ? '1px solid var(--border-color, #e5e7eb)' : 'none',
                  transition: 'padding 0.3s, border 0.3s'
                }}
              >
                <input 
                  type="checkbox" 
                  style={{ width: '18px', height: '18px', accentColor: '#EF4444', cursor: 'pointer' }}
                  checked={hasTasksAccess} 
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setHasTasksAccess(checked);
                    if (!checked) {
                      setDailyTasksPerms({ ...emptyPermissions });
                    } else {
                      setDailyTasksPerms({ ...defaultPermissions });
                    }
                  }} 
                />
                <span>{t('roles_permissions.daily_tasks_permissions')}</span>
              </label>

              <div 
                style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  overflow: 'hidden',
                  transition: 'all 0.4s ease-in-out',
                  maxHeight: hasTasksAccess ? '300px' : '0px',
                  opacity: hasTasksAccess ? 1 : 0,
                  marginTop: hasTasksAccess ? '16px' : '0px'
                }}
              >
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.view} onChange={() => handlePermChange('view')} />
                    <span>{t('roles_permissions.view_tasks')}</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.add} onChange={() => handlePermChange('add')} />
                    <span>{t('roles_permissions.add_task')}</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.edit} onChange={() => handlePermChange('edit')} />
                    <span>{t('roles_permissions.edit_task')}</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.delete} onChange={() => handlePermChange('delete')} />
                    <span>{t('roles_permissions.delete_task')}</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.editStatus} onChange={() => handlePermChange('editStatus')} />
                    <span>{t('roles_permissions.edit_status')}</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.addDetails} onChange={() => handlePermChange('addDetails')} />
                    <span>{t('roles_permissions.add_details')}</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={dailyTasksPerms.editDetails} onChange={() => handlePermChange('editDetails')} />
                    <span>{t('roles_permissions.edit_details')}</span>
                  </label>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>{t('roles_permissions.cancel')}</button>
            <button type="submit" className="btn-submit">{t('roles_permissions.save_role')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
