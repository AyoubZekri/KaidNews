import { useCallback, useEffect, useMemo, useState } from 'react';
import { Applink } from '../../../../LinkApi';
import { getData, postData, postForm } from '../../../../core/api/api';
import { showSnackbar } from '../../../../core/functions/Snacpar';
import { UserModel } from './user_model';

export interface RoleOption { id: string; name: string }

/** A document being added: a name and its file */
export interface NewDoc { key: number; name: string; file: File | null }

/** The form's text fields (the files are kept apart) */
export type UserForm = Record<string, string>;

const EMPTY_FORM: UserForm = {
  email: '', password: '', role_id: '',
  first_name: '', last_name: '', national_id: '', phone: '', birth_date: '', place_of_birth: '',
  bank_account_number: '', position: '', status: 'active',
};

/** The posts (for now only these two) */
export const POSITIONS = ['مشرف', 'موظف'];

/**
 * The users page (members and their accounts, one table) — the same as OEO's members:
 * the list, the add / edit form with the photo, the information and the documents, and the delete.
 */
export const useUsersController = () => {
  const [users, setUsers] = useState<UserModel[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // The form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<UserModel | null>(null);
  const [formData, setFormData] = useState<UserForm>(EMPTY_FORM);
  const [missing, setMissing] = useState<Record<string, boolean>>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [nationalIdFile, setNationalIdFile] = useState<File | null>(null);
  const [medicalFile, setMedicalFile] = useState<File | null>(null);
  const [insuranceFile, setInsuranceFile] = useState<File | null>(null);
  const [newDocs, setNewDocs] = useState<NewDoc[]>([]);
  const [removedDocs, setRemovedDocs] = useState<number[]>([]);
  /** Shown once after adding: the account's login and its password */
  const [createdAccount, setCreatedAccount] = useState<{ email: string; password: string } | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      const data = await getData<any[]>(Applink.users);
      setUsers(data.map(UserModel.fromJson));
    } catch (e) {
      showSnackbar('خطأ', e instanceof Error ? e.message : 'تعذّر تحميل المستخدمين', '#ef4444');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const data = await getData<any[]>(Applink.roles);
      setRoles(data.map(r => ({ id: String(r.id), name: r.name })));
    } catch { /* the form works without roles */ }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [fetchUsers, fetchRoles]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter(u =>
      (!filterStatus || u.status === filterStatus) &&
      (!q || [u.fullName, u.position, u.email, u.phone, u.national_id, u.role_name].some(v => v.toLowerCase().includes(q))));
  }, [users, searchQuery, filterStatus]);

  const resetFiles = () => {
    setPhotoFile(null);
    setRemovePhoto(false);
    setNationalIdFile(null);
    setMedicalFile(null);
    setInsuranceFile(null);
    setNewDocs([]);
    setRemovedDocs([]);
    setMissing({});
  };

  const openAddDialog = () => {
    setUserToEdit(null);
    setFormData(EMPTY_FORM);
    resetFiles();
    setIsFormOpen(true);
  };

  const openEditDialog = (user: UserModel) => {
    setUserToEdit(user);
    setFormData({
      email: user.email, password: '', role_id: user.role_id,
      first_name: user.first_name, last_name: user.last_name, national_id: user.national_id, phone: user.phone,
      birth_date: user.birth_date, place_of_birth: user.place_of_birth, bank_account_number: user.bank_account_number,
      position: user.position, status: user.status,
    });
    resetFiles();
    setIsFormOpen(true);
  };

  const closeDialog = () => {
    setIsFormOpen(false);
    setUserToEdit(null);
  };

  const handleFormDataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (missing[name]) setMissing(prev => ({ ...prev, [name]: false }));
  };

  const setField = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (missing[name]) setMissing(prev => ({ ...prev, [name]: false }));
  };

  // The other documents
  const addDocRow = () => setNewDocs(prev => [...prev, { key: Date.now(), name: '', file: null }]);
  const updateDocRow = (key: number, patch: Partial<NewDoc>) => setNewDocs(prev => prev.map(d => (d.key === key ? { ...d, ...patch } : d)));
  const removeDocRow = (key: number) => setNewDocs(prev => prev.filter(d => d.key !== key));
  const removeExistingDoc = (id: number) => setRemovedDocs(prev => [...prev, id]);

  /** The form opened from a role's window: its role is not sent (the role's window saves it) */
  const [omitRole, setOmitRole] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = formData.email.trim();
    const empty: Record<string, boolean> = {
      first_name: !formData.first_name.trim(),
      last_name: !formData.last_name.trim(),
      // The post is required (مشرف / موظف)
      position: !String(formData.position || '').trim(),
      // Empty: the default one (kaidnews<id>@kaidnews.com); typed: it must be right
      email: !!email && !/^\S+@\S+\.\S+$/.test(email),
      // Added: chosen, or empty for a random one; edited: empty keeps it
      password: !!formData.password && formData.password.length < 6,
    };
    // An added document: its name (under it) and its file; a row left fully empty is skipped
    const docs = newDocs.filter(d => d.name.trim() || d.file);
    docs.forEach(d => { if (!d.name.trim()) empty[`doc-${d.key}`] = true; });
    setMissing(empty);
    if (Object.values(empty).some(Boolean)) return;
    if (docs.some(d => !d.file)) {
      showSnackbar('خطأ', 'اختر ملف كل وثيقة مضافة', '#ef4444');
      return;
    }

    const fd = new FormData();
    Object.entries({ ...formData, email }).forEach(([key, value]) => {
      if (key === 'password' && !value) return;
      // From a role's window the role is the window's (saved with it): not sent
      if (key === 'role_id' && omitRole) return;
      fd.append(key, value ?? '');
    });
    if (photoFile) fd.append('photo', photoFile);
    else if (removePhoto) fd.append('remove_photo', '1');
    if (nationalIdFile) fd.append('national_id_document', nationalIdFile);
    if (medicalFile) fd.append('medical_certificate', medicalFile);
    if (insuranceFile) fd.append('insurance_document', insuranceFile);
    docs.forEach((d, i) => {
      fd.append(`extra_documents[${i}][name]`, d.name.trim());
      fd.append(`extra_documents[${i}][file]`, d.file as File);
    });
    if (userToEdit) {
      fd.append('id', userToEdit.id);
      removedDocs.forEach(id => fd.append('remove_documents[]', String(id)));
    }

    setIsSaving(true);
    try {
      const res = await postForm(userToEdit ? Applink.updateUser : Applink.createUser, fd);
      // The login to hand over, set with the form's closing (a window waiting for it stays open)
      if (!userToEdit && res.account) setCreatedAccount(res.account);
      else showSnackbar('تم', 'تم حفظ التعديلات', '#16a34a');
      closeDialog();
      await fetchUsers();
    } catch (err) {
      showSnackbar('خطأ', err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ', '#ef4444');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteUser = async (user: UserModel) => {
    try {
      await postData(Applink.deleteUser, { id: user.id });
      setUsers(prev => prev.filter(u => u.id !== user.id));
      showSnackbar('تم', 'تم حذف العضو', '#16a34a');
    } catch (err) {
      showSnackbar('خطأ', err instanceof Error ? err.message : 'حدث خطأ أثناء الحذف', '#ef4444');
    }
  };

  /** The account's password in clear (null: set before copies were kept) */
  const showPassword = async (user: UserModel): Promise<string | null> => {
    const res = await postData(Applink.userPassword, { id: user.id });
    return res.password ?? null;
  };

  /** A new random password, returned to hand it over */
  const generatePassword = async (user: UserModel): Promise<string> => {
    const res = await postData(Applink.generatePassword, { id: user.id });
    return res.password;
  };

  return {
    users, filteredUsers, roles, isLoading, isSaving,
    searchQuery, setSearchQuery, filterStatus, setFilterStatus,
    isFormOpen, userToEdit, formData, setField, handleFormDataChange, missing,
    photoFile, setPhotoFile, removePhoto, setRemovePhoto,
    nationalIdFile, setNationalIdFile, medicalFile, setMedicalFile, insuranceFile, setInsuranceFile,
    newDocs, addDocRow, updateDocRow, removeDocRow, removedDocs, removeExistingDoc,
    openAddDialog, openEditDialog, closeDialog, handleSave, deleteUser,
    showPassword, generatePassword, createdAccount, setCreatedAccount, setOmitRole,
  };
};

export type UsersController = ReturnType<typeof useUsersController>;
