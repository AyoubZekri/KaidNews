import React, { useState, useEffect } from 'react';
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
      <div className="task-dialog role-dialog" style={{ fontFamily: 'var(--sans)' }} onClick={(e) => e.stopPropagation()} dir="rtl">
        <div className="task-dialog-header">
          <h2>{userToEdit ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-row">
            <CustomInput 
              label="الاسم" 
              required 
              type="text" 
              value={firstName} 
              onChange={(e) => setFirstName(e.target.value)} 
              placeholder="مثال: أحمد" 
            />
            <CustomInput 
              label="اللقب" 
              required 
              type="text" 
              value={lastName} 
              onChange={(e) => setLastName(e.target.value)} 
              placeholder="مثال: محمد" 
            />
          </div>

          <CustomInput 
            label="البريد الإلكتروني" 
            required 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="example@kaidnews.com" 
          />

          <CustomInput 
            label="كلمة المرور" 
            required={!userToEdit} 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="********" 
          />

          <div className="form-row">
            <CustomDropdown<string>
              label="الدور"
              value={roleId}
              options={roleOptions}
              onChange={(val) => setRoleId(val)}
            />
          </div>

          <div className="form-actions" style={{ marginTop: '24px' }}>
            <button type="button" className="btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-submit">حفظ المستخدم</button>
          </div>
        </form>
      </div>
    </div>
  );
};
