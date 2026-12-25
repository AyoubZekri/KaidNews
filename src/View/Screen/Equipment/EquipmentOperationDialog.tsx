/* eslint-disable @typescript-eslint/no-explicit-any -- operations and equipment come untyped from the API */
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Minus, PackageCheck, Plus, Save, Trash2, X } from 'lucide-react';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { useAuth } from '../../../core/context/AuthContext';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { HANDOVER_CONDITIONS, availableOf, isoDay } from '../../Mobile/MobileEquipment/equipmentUtils';
import type { OperationItem, useEquipmentOperationController } from './EquipmentOperationController';
import { LoanReceiver, LoanSteps } from './LoanSteps';
import type { LoanStep } from './LoanSteps';
import { giverName, isExternal, loanMemberName } from './receiver';
import type { LoanKind } from './receiver';
import './Equipment.css';
import './EquipmentOperations.css';
import '../TransportCoffee/TransportCoffee.css';

let made = 0;
const newItem = (): OperationItem => ({ id: `new-${++made}`, equipment_id: '', quantity: '1', condition: 'جيد' });

/**
 * A handover (the computer and the phone), in three dialogs: inside or outside, who receives, then the equipment.
 * Its date is the day it is saved. An edit opens on the equipment and keeps its date.
 */
export const EquipmentOperationDialog: React.FC<{
  onClose: () => void;
  controller: ReturnType<typeof useEquipmentOperationController>;
  editingOperation?: any;
}> = ({ onClose, controller, editingOperation: editing }) => {
  const { equipments, members, createOperation, updateOperation } = controller;

  const { user } = useAuth();
  const [step, setStep] = useState<LoanStep>(editing ? 'items' : 'kind');
  const [kind, setKind] = useState<LoanKind>(isExternal(editing) ? 'external' : 'internal');
  const [memberId, setMemberId] = useState<string>(editing?.member_id ? String(editing.member_id) : '');
  const [externalName, setExternalName] = useState<string>(editing?.external_name || '');
  // Outside: the day it comes back
  const [dueBack, setDueBack] = useState<string>(editing?.due_back || '');
  const day: string = editing?.operation_date || isoDay();
  const [items, setItems] = useState<OperationItem[]>(() =>
    editing?.movements?.length
      ? editing.movements.map((m: any) => ({
        id: String(m.id),
        equipment_id: String(m.equipment_id ?? ''),
        quantity: String(m.quantity ?? 1),
        condition: m.delivery_condition || 'جيد',
      }))
      : [newItem()],
  );
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const setItem = (id: string, field: keyof OperationItem, value: string) =>
    setItems(list => list.map(i => (i.id === id ? { ...i, [field]: value } : i)));

  // In store, with what this operation (edited) still has out: it goes back first
  const inStore = (eq: any) => availableOf(eq) + (editing?.movements ?? [])
    .filter((m: any) => String(m.equipment_id) === String(eq.id) && !m.return_date)
    .reduce((sum: number, m: any) => sum + Number(m.quantity), 0);

  const errorOf = (item: OperationItem) => {
    const eq = equipments.find(e => String(e.id) === item.equipment_id);
    if (!eq) return 'اختر العتاد';
    if (!(Number(item.quantity) > 0)) return 'أدخل الكمية';
    return Number(item.quantity) > inStore(eq) ? `المتوفر ${inStore(eq)}` : null;
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (items.some(errorOf)) return;
    const external = kind === 'external';
    if (external ? !externalName || !dueBack : !memberId) {
      showSnackbar('خطأ', 'اختر المستلم', '#ef4444');
      setStep('who');
      return;
    }
    const to = { memberId: external ? '' : memberId, externalName: external ? externalName : '', dueBack };
    setSaving(true);
    const ok = editing
      ? await updateOperation(editing.id, to, day, items)
      : await createOperation(to, day, items);
    setSaving(false);
    if (ok) onClose();
  };

  if (step !== 'items') {
    return (
      <LoanSteps
        step={step}
        kind={kind}
        members={members}
        memberId={memberId}
        externalName={externalName}
        dueBack={dueBack}
        from={day}
        onKind={k => { setKind(k); setStep('who'); }}
        onMember={id => { setMemberId(id); setStep('items'); }}
        onExternal={(name, back) => { setExternalName(name); setDueBack(back); setStep('items'); }}
        onBack={() => setStep('kind')}
        onClose={onClose}
      />
    );
  }

  // Who hands it: the signed-in account (an edit keeps its own)
  const giver = editing ? giverName(editing) : loanMemberName(user);
  const receiver = kind === 'external' ? externalName : loanMemberName(members.find(m => String(m.id) === memberId) ?? editing?.member);

  return createPortal(
    <div className="eq-dialog-overlay eq-steps" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <PackageCheck size={24} className="eq-dialog-icon" />
            <h2>{editing ? 'تعديل عملية تسليم' : 'عملية تسليم عتاد'}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
        </div>

        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <LoanReceiver kind={kind} name={receiver} dueBack={dueBack} giver={giver} onChange={() => setStep('kind')} />

            <div className="tc-types-head">
              <label>العتاد</label>
              <button type="button" className="tc-link" onClick={() => setItems(list => [...list, newItem()])}><Plus size={15} /> إضافة صنف</button>
            </div>

            {items.map(item => {
              const qty = Number(item.quantity) || 0;
              const error = errorOf(item);
              return (
                <div key={item.id} className="eq-loan-item">
                  <div className="eq-loan-pick">
                    <CustomDropdown<string>
                      value={item.equipment_id}
                      onChange={v => setItem(item.id, 'equipment_id', v)}
                      options={equipments.map(eq => ({ value: String(eq.id), label: `${eq.name} (متوفر: ${inStore(eq)})` }))}
                      placeholder="اختر العتاد"
                    />
                    {items.length > 1 && (
                      <button type="button" className="tc-icon" onClick={() => setItems(list => list.filter(i => i.id !== item.id))} title="إزالة" aria-label="إزالة"><Trash2 size={16} /></button>
                    )}
                  </div>
                  <div className="eq-loan-line">
                    <label>الكمية</label>
                    <div className="tc-stepper">
                      <button type="button" onClick={() => setItem(item.id, 'quantity', String(qty + 1))} aria-label="أكثر"><Plus size={18} /></button>
                      <input type="number" inputMode="numeric" min="1" value={item.quantity} onChange={e => setItem(item.id, 'quantity', e.target.value.replace(/\D/g, ''))} aria-label="الكمية" />
                      <button type="button" onClick={() => setItem(item.id, 'quantity', String(Math.max(1, qty - 1)))} disabled={qty <= 1} aria-label="أقل"><Minus size={18} /></button>
                    </div>
                  </div>
                  <div className="eq-loan-line">
                    <label>الحالة</label>
                    <div className="eq-loan-conds">
                      {HANDOVER_CONDITIONS.map(x => (
                        <button key={x} type="button" className={item.condition === x ? 'on' : ''} aria-pressed={item.condition === x} onClick={() => setItem(item.id, 'condition', x)}>{x}</button>
                      ))}
                    </div>
                  </div>
                  {tried && error && <small className="tc-err">{error}</small>}
                </div>
              );
            })}
          </div>

          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={() => setStep('who')} disabled={saving}>رجوع</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Save size={18} />}
              {editing ? 'حفظ' : 'تأكيد'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
