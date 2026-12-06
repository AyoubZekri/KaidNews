import React, { useEffect, useMemo, useState } from 'react';
import { PickerField } from '../../../shared/PickerField';
import { createPortal } from 'react-dom';
import {
  ArrowRight, Camera, User, IdCard, Phone, Briefcase, MapPin, CalendarDays, Mail, Landmark, UploadCloud,
  CheckCircle2, Eye, EyeOff, FileText, Save, X, Plus, Lock, Shield,
} from 'lucide-react';
import defaultAvatar from '../../../../assets/AVETER.png';
import { fileUrl } from '../../../../LinkApi';
import { POSITIONS, type UsersController } from './UsersController';
import { showSnackbar } from '../../../../core/functions/Snacpar';
import { useIsMobile } from '../../../../core/functions/useIsMobile';
import { MobileSelect } from '../../../Mobile/widgets/MobileSelect';
import { useBackCloses } from '../../../Mobile/widgets/useBackCloses';
import './MemberForm.css';

type IconType = React.ComponentType<{ size?: number }>;

const STATUS_OPTIONS = [
  { value: 'active', label: 'نشط' },
  { value: 'inactive', label: 'غير نشط' },
  { value: 'suspended', label: 'موقوف' },
];

/** A field; error: its message right under it */
const Field: React.FC<{ label: string; icon: IconType; required?: boolean; error?: string; children: React.ReactNode }> = ({ label, icon: Icon, required, error, children }) => (
  <label className="mf-field">
    <span className="mf-label">{label}{required && <em> *</em>}</span>
    <span className={`mf-control ${error ? 'is-missing' : ''}`}>
      <Icon size={18} />
      {children}
    </span>
    {error && <small className="member-field-error">{error}</small>}
  </label>
);

const Section: React.FC<{ title: string; icon: IconType; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
  <section className="mf-section">
    <h3 className="mf-section-title">
      <span className="mf-section-icon"><Icon size={16} /></span>
      {title}
    </h3>
    <div className="mf-section-body">{children}</div>
  </section>
);

const openFile = (path: string) => window.open(fileUrl(path), '_blank', 'noopener');

/**
 * Add / edit a user (the member and its account) — OEO's member form: the photo, the account, the basic
 * information, the post and the documents. A window on a computer, the whole screen on a phone.
 */
/**
 * hideRole: from a role's window (the role is the window's).
 * noAccount: from the members page — no «الحساب» section (email, password): they are managed in «إدارة المستخدمين»
 * (a new member gets the default email kaidnews<id>@kaidnews.com and a random password; an edited one keeps theirs).
 */
export const MemberForm: React.FC<{ controller: UsersController; hideRole?: boolean; noAccount?: boolean }> = ({ controller, hideRole, noAccount }) => {
  const {
    userToEdit, formData, setField, handleFormDataChange, handleSave, closeDialog, missing, isSaving, roles,
    photoFile, setPhotoFile, removePhoto, setRemovePhoto,
    nationalIdFile, setNationalIdFile, medicalFile, setMedicalFile, insuranceFile, setInsuranceFile,
  } = controller;

  // The password shown (the eye): editing with nothing typed, the account's current password is brought first
  const [pwShown, setPwShown] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const togglePassword = async () => {
    if (pwShown) { setPwShown(false); return; }
    if (userToEdit && !formData.password) {
      setPwLoading(true);
      try {
        const current = await controller.showPassword(userToEdit);
        if (current) setField('password', current);
        else showSnackbar('كلمة المرور غير معروفة', 'اكتب كلمة مرور جديدة لهذا الحساب', '#f59e0b');
      } catch (e) {
        showSnackbar('خطأ', e instanceof Error ? e.message : 'تعذّر عرض كلمة المرور', '#ef4444');
      } finally {
        setPwLoading(false);
      }
    }
    setPwShown(true);
  };

  // Editing: the account's current password is shown at once (in clear); unknown (set before copies were kept): empty
  const editedId = userToEdit?.id;
  useEffect(() => {
    if (!editedId || noAccount || !userToEdit) return;
    let alive = true;
    setPwLoading(true);
    controller.showPassword(userToEdit)
      .then(current => {
        if (!alive || !current) return;
        setField('password', current);
        setPwShown(true);
      })
      .catch(() => undefined)
      .finally(() => { if (alive) setPwLoading(false); });
    return () => { alive = false; };
  }, [editedId, noAccount]); // eslint-disable-line react-hooks/exhaustive-deps -- once per account opened

  const mobile = useIsMobile();
  // The phone's back button closes the form (and stays on the page), as OEO's
  useBackCloses(closeDialog, !mobile);

  // Escape closes the window
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDialog(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeDialog]);

  // Object URL for the picked photo, released when it changes
  const photoPreview = useMemo(() => (photoFile ? URL.createObjectURL(photoFile) : null), [photoFile]);
  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);
  const currentPhoto = userToEdit?.photo && !removePhoto ? userToEdit.photo : null;
  const shownPhoto = photoPreview || currentPhoto;

  const onPhotoPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setRemovePhoto(false);
    }
    e.target.value = '';
  };

  const fullName = `${formData.first_name || ''} ${formData.last_name || ''}`.trim();

  const documents: { label: string; file: File | null; setFile: (f: File | null) => void; existing?: string | null }[] = [
    { label: 'البطاقة الوطنية', file: nationalIdFile, setFile: setNationalIdFile, existing: userToEdit?.national_id_document },
    { label: 'الشهادة الطبية', file: medicalFile, setFile: setMedicalFile, existing: userToEdit?.medical_certificate },
    { label: 'شهادة التأمين', file: insuranceFile, setFile: setInsuranceFile, existing: userToEdit?.insurance_document },
  ];

  return createPortal(
    // A window on a computer; on a phone the whole screen (OEO's member form page)
    <div className={mobile ? 'amw-phone' : 'amw-desk-modal'} onMouseDown={mobile ? undefined : e => { if (e.target === e.currentTarget) closeDialog(); }}>
      <div className="mf-screen" role="dialog" aria-modal="true" aria-label={userToEdit ? 'تعديل العضو' : 'إضافة عضو'} dir="rtl">
        <header className="mf-appbar">
          <button type="button" className="mf-back" onClick={closeDialog} aria-label="رجوع">
            <ArrowRight size={22} />
          </button>
          <h1>{userToEdit ? 'تعديل العضو' : 'إضافة عضو'}</h1>
          <span className="mf-appbar-spacer" aria-hidden="true" />
        </header>

        <form id="memberForm" className="mf-body" onSubmit={handleSave} noValidate>
          {/* Photo + live preview of the name */}
          <div className="mf-hero">
            <label className="mf-photo">
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onPhotoPicked} hidden />
              <img src={shownPhoto || defaultAvatar} alt="صورة العضو" />
              <span className="mf-photo-badge"><Camera size={16} /></span>
            </label>
            <div className="mf-hero-text">
              <strong>{fullName || 'عضو جديد'}</strong>
              {formData.position && <span>{formData.position}</span>}
            </div>
            {shownPhoto && (
              <button type="button" className="mf-remove-photo" onClick={() => { setPhotoFile(null); setRemovePhoto(true); }}>إزالة الصورة</button>
            )}
          </div>

          {/* The account: its email is the login (not on the members page) */}
          {!noAccount && <Section title="الحساب" icon={Lock}>
            {/* Empty: the default one, kaidnews<id>@kaidnews.com */}
            <Field label="البريد الإلكتروني" icon={Mail} error={missing.email ? 'اكتب بريداً إلكترونياً صحيحاً' : undefined}>
              <input
                type="email" name="email" value={formData.email} onChange={handleFormDataChange} dir="ltr" autoComplete="off"
                className="mf-input-right"
                placeholder={userToEdit ? `kaidnews${userToEdit.id}@kaidnews.com` : 'kaidnews…@kaidnews.com'}
              />
            </Field>
            <Field label="كلمة المرور" icon={Lock} error={missing.password ? 'ستة أحرف على الأقل' : undefined}>
              <input
                type={pwShown ? 'text' : 'password'} name="password" value={formData.password} onChange={handleFormDataChange} dir="ltr" autoComplete="new-password"
                className="mf-input-right"
                placeholder="*********"
              />
              {/* إظهار كلمة المرور: what is typed, or (editing, nothing typed) the account's current one */}
              <button
                type="button" className="mf-pw-eye" onClick={togglePassword} disabled={pwLoading}
                aria-label={pwShown ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} title={pwShown ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {pwShown ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </Field>
            {!hideRole && <Field label="الدور" icon={Shield}>
              <select name="role_id" value={formData.role_id} onChange={handleFormDataChange}>
                <option value="">بدون دور</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </Field>}
          </Section>}

          <Section title="المعلومات الأساسية" icon={User}>
            <div className="mf-row">
              <Field label="الاسم" icon={User} required error={missing.first_name ? 'اكتب الاسم' : undefined}>
                <input type="text" name="first_name" value={formData.first_name} onChange={handleFormDataChange} />
              </Field>
              <Field label="اللقب" icon={User} required error={missing.last_name ? 'اكتب اللقب' : undefined}>
                <input type="text" name="last_name" value={formData.last_name} onChange={handleFormDataChange} />
              </Field>
            </div>
            <Field label="رقم التعريف الوطني" icon={IdCard}>
              <input type="text" name="national_id" inputMode="numeric" value={formData.national_id} onChange={handleFormDataChange} dir="ltr" />
            </Field>
            <Field label="رقم الهاتف" icon={Phone}>
              <input type="tel" name="phone" value={formData.phone} onChange={handleFormDataChange} dir="ltr" />
            </Field>
            <Field label="تاريخ الميلاد" icon={CalendarDays}>
              <PickerField type="date" className="mf-date" picker={false} value={formData.birth_date} aria-label="تاريخ الميلاد" onChange={v => handleFormDataChange({ target: { name: 'birth_date', value: v } } as React.ChangeEvent<HTMLInputElement>)} />
            </Field>
            <Field label="مكان الميلاد" icon={MapPin}>
              <input type="text" name="place_of_birth" value={formData.place_of_birth} onChange={handleFormDataChange} />
            </Field>
            <Field label="حساب مالي" icon={Landmark}>
              <input type="text" name="bank_account_number" value={formData.bank_account_number} onChange={handleFormDataChange} dir="ltr" />
            </Field>
          </Section>

          <Section title="المنصب" icon={Briefcase}>
            {/* The post (required): «القائد», «مدير تنفيذي» or «موظف» (a computer: a list; a phone: a sheet from the bottom) */}
            <div className={missing.position ? 'mf-select-missing' : ''}>
              <MobileSelect
                label="المنصب *"
                icon={Briefcase}
                value={formData.position || ''}
                options={[
                  ...POSITIONS.map(p => ({ value: p, label: p })),
                  // A post given before (another one): kept, shown with the others
                  ...(formData.position && !POSITIONS.includes(formData.position) ? [{ value: formData.position, label: formData.position }] : []),
                ]}
                onChange={v => setField('position', v)}
                placeholder="اختر المنصب"
              />
              {missing.position && <small className="member-field-error">اختر المنصب</small>}
            </div>

            {/* Active or not: when editing only (an added user is active) */}
            {userToEdit && (
              <div className="mf-field">
                <span className="mf-label">الحالة<em> *</em></span>
                <div className="mf-segment status">
                  {STATUS_OPTIONS.map(s => (
                    <button
                      key={s.value}
                      type="button"
                      className={`st-${s.value} ${formData.status === s.value ? 'active' : ''}`}
                      onClick={() => setField('status', s.value)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Section>

          <Section title="المستندات والوثائق" icon={FileText}>
            {documents.map(doc => {
              const hasExisting = !!doc.existing && !doc.file;
              return (
                <div key={doc.label} className={`mf-doc ${doc.file || hasExisting ? 'done' : ''}`}>
                  <span className="mf-doc-icon">
                    {doc.file || hasExisting ? <CheckCircle2 size={20} /> : <UploadCloud size={20} />}
                  </span>
                  <span className="mf-doc-text">
                    <strong>{doc.label}</strong>
                    <small>{doc.file ? doc.file.name : hasExisting ? 'ملف مرفق مسبقاً' : 'PDF أو صورة'}</small>
                  </span>
                  {hasExisting && (
                    <button type="button" className="mf-doc-view" onClick={() => openFile(doc.existing!)} aria-label="عرض الملف">
                      <Eye size={16} />
                    </button>
                  )}
                  <label className="mf-doc-pick">
                    {doc.file || hasExisting ? 'تغيير' : 'رفع'}
                    <input type="file" accept="image/*,.pdf" hidden onChange={e => doc.setFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
              );
            })}

            {/* Other documents: the user's (view, take off), then the ones being added (a name and a file each) */}
            {(userToEdit?.documents || []).filter(d => !controller.removedDocs.includes(d.id)).map(d => (
              <div key={`old-${d.id}`} className="mf-doc done">
                <span className="mf-doc-icon"><CheckCircle2 size={20} /></span>
                <span className="mf-doc-text">
                  <strong>{d.name}</strong>
                  <small>ملف مرفق مسبقاً</small>
                </span>
                <button type="button" className="mf-doc-view" onClick={() => openFile(d.file)} aria-label="عرض الملف">
                  <Eye size={16} />
                </button>
                <button type="button" className="mf-doc-remove" onClick={() => controller.removeExistingDoc(d.id)} aria-label="إزالة الوثيقة" title="إزالة الوثيقة">
                  <X size={16} />
                </button>
              </div>
            ))}
            {controller.newDocs.map(d => {
              const noName = missing[`doc-${d.key}`];
              return (
                <div key={d.key} className={`mf-doc mf-doc-new ${d.file ? 'done' : ''} ${noName ? 'has-error' : ''}`}>
                  <span className="mf-doc-icon">{d.file ? <CheckCircle2 size={20} /> : <UploadCloud size={20} />}</span>
                  <span className="mf-doc-text">
                    <input
                      type="text"
                      className="mf-doc-name"
                      value={d.name}
                      onChange={e => controller.updateDocRow(d.key, { name: e.target.value })}
                      placeholder="اسم الوثيقة"
                      maxLength={255}
                      aria-invalid={noName || undefined}
                    />
                    <small>{noName ? 'اكتب اسم الوثيقة' : d.file ? d.file.name : 'PDF أو صورة'}</small>
                  </span>
                  <label className="mf-doc-pick">
                    {d.file ? 'تغيير' : 'رفع'}
                    <input type="file" accept="image/*,.pdf" hidden onChange={e => controller.updateDocRow(d.key, { file: e.target.files?.[0] || null })} />
                  </label>
                  <button type="button" className="mf-doc-remove" onClick={() => controller.removeDocRow(d.key)} aria-label="حذف الوثيقة" title="حذف">
                    <X size={16} />
                  </button>
                </div>
              );
            })}
            <button type="button" className="mf-adddoc" onClick={controller.addDocRow}>
              <Plus size={18} />إضافة وثيقة
            </button>
          </Section>
        </form>

        <footer className="mf-footer">
          <button type="submit" form="memberForm" className="mf-save" disabled={isSaving}>
            <Save size={18} />
            {isSaving ? 'جاري الحفظ...' : userToEdit ? 'حفظ التعديلات' : 'إضافة العضو'}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
};
