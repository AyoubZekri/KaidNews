import React, { useState } from 'react';
import { UserRound, Phone, Mail, CalendarDays, IdCard, FileText, Pencil, Landmark, Briefcase } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import { SidePanel } from '../../shared/SidePanel';
import { openDocument } from '../../widget/openDocument';
import { fileUrl } from '../../../LinkApi';
import type { UserModel } from '../UsersManagement/Users/user_model';
import { MemberPhoto } from './MemberPhoto';
import { MemberServices } from './MemberServices';
import '../../shared/kit.css';
import './MemberDetails.css';

const STATUS: Record<string, { label: string; tone: string }> = {
  active: { label: 'نشط', tone: 'green' },
  suspended: { label: 'موقوف', tone: 'red' },
  inactive: { label: 'غير نشط', tone: 'red' },
};

/** One line of the details: its label and its value ("—" when empty) */
const Fact: React.FC<{ icon: typeof Phone; label: string; value?: React.ReactNode; ltr?: boolean }> = ({ icon: Icon, label, value, ltr }) => (
  <div className="mdt-fact">
    <span className="mdt-fact-icon"><Icon size={15} /></span>
    <span className="mdt-fact-text">
      <small>{label}</small>
      <b dir={ltr ? 'ltr' : undefined}>{value || '—'}</b>
    </span>
  </div>
);

/** A member's details (OEO's): photo and name, then their information and documents (computer window, phone page) */
export const MemberDetails: React.FC<{
  member: UserModel;
  mobile: boolean;
  onEdit?: () => void;
  onClose: () => void;
}> = ({ member: m, mobile, onEdit, onClose }) => {
  const status = STATUS[m.status] || STATUS.inactive;
  const docs = [
    { label: 'بطاقة التعريف', file: m.national_id_document },
    { label: 'الشهادة الطبية', file: m.medical_certificate },
    { label: 'التأمين', file: m.insurance_document },
    // Its other documents
    ...m.documents.map(d => ({ label: d.name, file: d.file })),
  ].filter(d => d.file) as { label: string; file: string }[];
  const photo = m.photo || defaultAvatar;
  // The photo, big (a tap on it)
  const [photoOpen, setPhotoOpen] = useState(false);

  return (
    <SidePanel
      mobile={mobile}
      layer={2}
      icon={UserRound}
      title="تفاصيل العضو"
      onClose={onClose}
      footer={(
        <>
          {!mobile && <button type="button" className="btn-cancel tk-dlg-btn" onClick={onClose}>إغلاق</button>}
          {onEdit && (
            <button type="button" className={`tk-btn primary ${mobile ? 'block' : 'tk-dlg-btn'}`} onClick={onEdit}>
              <Pencil size={17} />تعديل
            </button>
          )}
        </>
      )}
    >
      <div className="mdt">
        <section className="mdt-head">
          {/* The photo (or the default one): a tap shows it big */}
          <button type="button" className="mdt-photo" onClick={() => setPhotoOpen(true)} aria-label="تكبير الصورة" title="تكبير الصورة">
            <img src={photo} alt="" onError={e => { if (e.currentTarget.src !== defaultAvatar) e.currentTarget.src = defaultAvatar; }} />
          </button>
          <div>
            <h3>{m.fullName}</h3>
            <span className="mdt-tags">
              {m.position && <em>{m.position}</em>}
              <em className={`tone-${status.tone}`}>{status.label}</em>
            </span>
          </div>
        </section>

        <section className="mdt-box">
          <Fact icon={Phone} label="الهاتف" value={m.phone} ltr />
          <Fact icon={Mail} label="البريد الإلكتروني" value={m.email} ltr />
          <Fact icon={CalendarDays} label="تاريخ ومكان الميلاد" value={[m.birth_date, m.place_of_birth].filter(Boolean).join(' · ')} />
          <Fact icon={IdCard} label="رقم التعريف الوطني" value={m.national_id} ltr />
          <Fact icon={Landmark} label="حساب مالي" value={m.bank_account_number} ltr />
          <Fact icon={Briefcase} label="المنصب" value={m.position} />
        </section>

        <MemberServices memberId={m.id} mobile={mobile} />

        {docs.length > 0 && (
          <section className="mdt-docs">
            {docs.map(d => (
              <button key={`${d.label}-${d.file}`} type="button" onClick={() => openDocument(fileUrl(d.file), d.label)}>
                <FileText size={16} />{d.label}
              </button>
            ))}
          </section>
        )}
      </div>
      {photoOpen && <MemberPhoto src={photo} name={m.fullName} onClose={() => setPhotoOpen(false)} />}
    </SidePanel>
  );
};
