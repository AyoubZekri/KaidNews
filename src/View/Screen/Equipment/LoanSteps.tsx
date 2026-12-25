import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Building2, PackageCheck, UserRound, Users, X } from 'lucide-react';
import { PickerField } from '../../shared/PickerField';
import { MembersPicker } from '../../shared/MembersPicker';
import { loanMemberName, type LoanKind, type LoanMember } from './receiver';
import { shortDate } from '../../Mobile/MobileEquipment/equipmentUtils';
import './Equipment.css';
import './EquipmentOperations.css';
import '../TransportCoffee/TransportCoffee.css';

/** A handover goes through three dialogs: inside or outside, then who receives, then the equipment */
export type LoanStep = 'kind' | 'who' | 'items';

const KINDS = [
  { value: 'internal' as const, label: 'إعارة داخلية', icon: Users },
  { value: 'external' as const, label: 'إعارة خارجية', icon: Building2 },
];

interface LoanStepsProps {
  step: 'kind' | 'who';
  kind: LoanKind;
  members: LoanMember[];
  memberId: string;
  externalName: string;
  /** Outside: the day it comes back, not before the handover's day */
  dueBack: string;
  from: string;
  onKind: (kind: LoanKind) => void;
  onMember: (id: string) => void;
  onExternal: (name: string, dueBack: string) => void;
  /** From who receives, back to the kind */
  onBack: () => void;
  onClose: () => void;
}

/** The first two dialogs (the computer and the phone): a tap on a kind, then a member chosen or a name written */
export const LoanSteps: React.FC<LoanStepsProps> = ({ step, kind, members, memberId, externalName, dueBack, from, onKind, onMember, onExternal, onBack, onClose }) => {
  const [picked, setPicked] = useState(memberId);
  const [name, setName] = useState(externalName);
  const [back, setBack] = useState(dueBack);
  const [tried, setTried] = useState(false);

  const people = members.map(m => ({ id: Number(m.id), name: loanMemberName(m) }));

  const backError = !back ? 'حدد تاريخ الإرجاع' : back < from ? 'التاريخ قبل يوم التسليم' : null;

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (kind === 'internal') {
      if (picked) onMember(picked);
    } else if (name.trim() && !backError) onExternal(name.trim(), back);
  };

  return createPortal(
    <div className="eq-dialog-overlay eq-steps" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog eq-step" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            {step === 'who'
              ? <button type="button" className="eq-close-btn" onClick={onBack} aria-label="رجوع"><ArrowRight size={22} /></button>
              : <PackageCheck size={24} className="eq-dialog-icon" />}
            <h2>{step === 'kind' ? 'عملية تسليم عتاد' : kind === 'internal' ? 'العضو المستلم' : 'المستلم'}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
        </div>

        <div className="eq-dialog-body">
          {step === 'kind' && (
            <div className="eq-kinds">
              {KINDS.map(k => (
                <button key={k.value} type="button" onClick={() => onKind(k.value)}>
                  <span><k.icon size={30} /></span>
                  <strong>{k.label}</strong>
                </button>
              ))}
            </div>
          )}

          {step === 'who' && (
            <form id="eq-who" onSubmit={next} noValidate>
              {kind === 'internal' ? (
                <div className="tc-field">
                  <MembersPicker single label="" icon={UserRound} value={picked ? [picked] : []} users={people} onChange={ids => setPicked(ids[0] ?? '')} placeholder="اختر العضو" />
                  {tried && !picked && <small className="tc-err">اختر العضو</small>}
                </div>
              ) : (
                <>
                <div className="tc-field">
                  <label htmlFor="eq-ext-name">اسم الجهة أو الشخص</label>
                  <input id="eq-ext-name" type="text" autoFocus value={name} maxLength={255} onChange={e => setName(e.target.value)} />
                  {tried && !name.trim() && <small className="tc-err">اكتب اسم المستلم</small>}
                </div>
                <div className="tc-field">
                  <label>تاريخ الإرجاع</label>
                  <PickerField type="date" value={back} onChange={setBack} aria-label="تاريخ الإرجاع" />
                  {tried && backError && <small className="tc-err">{backError}</small>}
                </div>
                </>
              )}
            </form>
          )}
        </div>
        {step === 'who' && (
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onBack}>رجوع</button>
            <button type="submit" form="eq-who" className="eq-btn-save">التالي</button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};

/** On the equipment's dialog: who receives, and a tap to change it */
export const LoanReceiver: React.FC<{ kind: LoanKind; name: string; dueBack?: string; giver: string; onChange: () => void }> = ({ kind, name, dueBack, giver, onChange }) => (
  <div className="eq-receiver">
    <span className="eq-who-face">{kind === 'external' ? <Building2 size={20} /> : <UserRound size={20} />}</span>
    <span className="eq-who-text"><small>{kind === 'external' ? 'إعارة خارجية' : 'إعارة داخلية'}</small><strong>{name}</strong>{kind === 'external' && dueBack && <small>الإرجاع {shortDate(dueBack)}</small>}{giver && <small>سلّمه {giver}</small>}</span>
    <button type="button" onClick={onChange}>تغيير</button>
  </div>
);
