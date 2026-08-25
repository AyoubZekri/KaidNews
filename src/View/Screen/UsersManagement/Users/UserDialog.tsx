import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { CustomInput } from '../../../widget/CustomInput';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import { type User } from './UsersController';
import { useRolesController } from '../Roles/RolesController';

interface UserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: Omit<User, 'id'>) => void;
  userToEdit?: User | null;
}

export const UserDialog: React.FC<UserDialogProps> = ({ isOpen, onClose, onSave, userToEdit }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState('');

  // Fetch roles from RolesController
  const { roles } = useRolesController();
  const { t } = useTranslation();

  useEffect(() => {
    if (isOpen) {
      if (userToEdit) {
        setFirstName(userToEdit.firstName);
        setLastName(userToEdit.lastName);
        setEmail(userToEdit.email);
        setPassword(userToEdit.password || '');
        setRoleId(userToEdit.roleId);
      } else {
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        setRoleId(roles.length > 0 ? roles[0].id : '');
      }
    }
  }, [isOpen, userToEdit, roles]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      firstName,
      lastName,
      email,
      password,
      roleId,
    });
  };

  const roleOptions = roles.map(role => ({
    value: role.id,
    label: role.name
  }));

  return (
    <div className="task-dialog-overlay" onClick={onClose}>
      <div className="task-dialog role-dialog" style={{ fontFamily: 'var(--sans)' }} onClick={(e) => e.stopPropagation()}>
        <div className="task-dialog-header">
          <h2>{userToEdit ? t('users.edit_user') : t('users.add_new_user')}</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-row">
            <CustomInput 
              label={t('users.first_name')} 
              required 
              type="text" 
              value={firstName} 
              onChange={(e) => setFirstName(e.target.value)} 
              placeholder={t('users.first_name_placeholder')} 
            />
            <CustomInput 
              label={t('users.last_name')} 
              required 
              type="text" 
              value={lastName} 
              onChange={(e) => setLastName(e.target.value)} 
              placeholder={t('users.last_name_placeholder')} 
            />
          </div>

          <CustomInput 
            label={t('users.email')} 
            required 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="example@kaidnews.com" 
          />

          <CustomInput 
            label={t('users.password')} 
            required={!userToEdit} 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="********" 
          />

          <div className="form-row">
            <CustomDropdown<string>
              label={t('users.role')}
              value={roleId}
              options={roleOptions}
              onChange={(val) => setRoleId(val)}
            />
          </div>

          <div className="form-actions" style={{ marginTop: '24px' }}>
            <button type="button" className="btn-cancel" onClick={onClose}>{t('users.cancel')}</button>
            <button type="submit" className="btn-submit">{t('users.save_user')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
