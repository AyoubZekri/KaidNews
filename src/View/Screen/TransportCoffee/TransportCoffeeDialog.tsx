import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Bus, Coffee, Plus, Minus, Pencil, Trash2, Check, X, Loader2, Save, CheckCircle2, Clock } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { confirmDelete } from '../../shared/confirmDelete';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { moneyText } from '../Payments/finance/financeUtils';
import { fail, fullName, FUND_KEY, type CoffeeType, type FundLite, type Kind, type Member, type Op } from './transportCoffeeModel';
import '../Equipment/Equipment.css';
import '../Equipment/EquipmentOperations.css';
import './TransportCoffee.css';

const KINDS = [
  { value: 'transport' as const, label: 'تنقل', icon: Bus },
  { value: 'coffee' as const, label: 'قهوة', icon: Coffee },
];

interface Props {
  onClose: () => void;
  /** After a save, and after a coffee kind was added, changed or deleted */
  onChanged: () => void;
  members: Member[];
  types: CoffeeType[];
  funds: FundLite[];
  canManage: boolean;
  /** The operation changed (long press on it), else a new one */
  editing?: Op | null;
}

/**
 * A new operation of «النقل والقهوة» (or one changed): a first dialog, transport or coffee, then a second one: the member and the price (transport)
 * or the kind of coffee and how many (coffee), and whether it is paid («خالص») or not («غير خالص»; coffee: a debt on the member). The kinds of coffee and their prices are added and changed here too.
 */
export const TransportCoffeeDialog: React.FC<Props> = ({ onClose, onChanged, members, types, funds, canManage, editing }) => {
  // A new one asks for its kind first; an edit opens on its details
  const [picking, setPicking] = useState(!editing);
  const [kind, setKind] = useState<Kind>(editing?.kind ?? 'transport');
  const [memberId, setMemberId] = useState(editing?.member?.id ? String(editing.member.id) : '');
  const [amount, setAmount] = useState(editing?.kind === 'transport' ? String(editing.amount) : '');
  // The coffee kinds chosen and how many of each, all in one operation
  const [sel, setSel] = useState<{ id: number; qty: number }[]>(() =>
    editing?.items?.length
      ? editing.items.map(i => ({ id: i.coffee_type_id, qty: i.quantity || 1 }))
      : editing?.coffee_type_id ? [{ id: editing.coffee_type_id, qty: editing.quantity || 1 }] : [],
  );
  // Paid in full, or not at all (then owed)
  const [isPaid, setIsPaid] = useState(!editing || editing.paid == null || Number(editing.paid) >= Number(editing.amount));
  // The operation's fund; for a new one the fund used last time, else the first one
  const [fundId, setFundId] = useState(() => {
    if (editing) return editing.fund_id ? String(editing.fund_id) : 'none';
    const last = localStorage.getItem(FUND_KEY) || '';
    return last === 'none' || funds.some(f => String(f.id) === last) ? last : funds[0] ? String(funds[0].id) : 'none';
  });
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  // The coffee kind being added (id 0) or changed
  const [typeForm, setTypeForm] = useState<{ id: number; name: string; price: string } | null>(null);
  // A long press on a coffee kind starts choosing several: delete them together, or edit the one chosen
  const [picked, setPicked] = useState<number[] | null>(null);
  const pressTimer = useRef<number | null>(null);
  const pressedLong = useRef(false);

  const chosen = sel.flatMap(x => {
    const t = types.find(y => y.id === x.id);
    return t ? [{ type: t, qty: x.qty }] : [];
  });
  const total = kind === 'coffee' ? chosen.reduce((s, c) => s + c.type.price * c.qty, 0) : Number(amount) || 0;
  const errors = {
    member: !memberId ? 'اختر العضو' : null,
    amount: kind === 'transport' && !(Number(amount) > 0) ? 'أدخل السعر' : null,
    type: kind === 'coffee' && !chosen.length ? 'اختر نوع القهوة' : null,
  };
  const setQty = (id: number, qty: number) => setSel(list => list.map(x => (x.id === id ? { ...x, qty: Math.max(1, qty) } : x)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (errors.member || errors.amount || errors.type) return;
    setSaving(true);
    try {
      await client.post(editing ? '/transport-coffee/update' : '/transport-coffee/create', {
        ...(editing ? { id: editing.id } : {}),
        kind,
        member_id: Number(memberId),
        ...(kind === 'transport'
          ? { amount: Number(amount) }
          : { items: chosen.map(c => ({ coffee_type_id: c.type.id, quantity: c.qty })) }),
        paid: isPaid ? total : 0,
        fund_id: fundId && fundId !== 'none' ? Number(fundId) : null,
      });
      if (!editing) localStorage.setItem(FUND_KEY, fundId);
      showSnackbar('تم', editing ? 'تم التعديل' : kind === 'transport' ? 'تم تسجيل مصاريف النقل' : 'تم تسجيل بيع القهوة', '#10b981');
      onChanged();
      onClose();
    } catch (err) {
      fail(err, 'تعذر التسجيل');
    } finally {
      setSaving(false);
    }
  };

  const saveType = async () => {
    if (!typeForm) return;
    if (!typeForm.name.trim() || typeForm.price === '' || Number(typeForm.price) < 0) {
      showSnackbar('خطأ', 'أدخل الاسم والسعر', '#ef4444');
      return;
    }
    try {
      const body = { name: typeForm.name.trim(), price: Number(typeForm.price) };
      if (typeForm.id) await client.post('/coffee-types/update', { id: typeForm.id, ...body });
      else await client.post('/coffee-types/create', body);
      setTypeForm(null);
      onChanged();
    } catch (err) {
      fail(err, 'تعذر حفظ النوع');
    }
  };

  const startPress = (t: CoffeeType) => {
    if (!canManage || picked) return;
    pressedLong.current = false;
    pressTimer.current = window.setTimeout(() => {
      pressedLong.current = true;
      setPicked([t.id]);
      setTypeForm(null);
      navigator.vibrate?.(30);
    }, 500);
  };
  const endPress = () => {
    if (pressTimer.current) window.clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };
  const tapType = (t: CoffeeType) => {
    // The tap that ends a long press does not choose the kind
    if (pressedLong.current) { pressedLong.current = false; return; }
    if (picked) {
      const next = picked.includes(t.id) ? picked.filter(id => id !== t.id) : [...picked, t.id];
      setPicked(next.length ? next : null);
      return;
    }
    setSel(list => (list.some(x => x.id === t.id) ? list.filter(x => x.id !== t.id) : [...list, { id: t.id, qty: 1 }]));
  };

  const editPicked = () => {
    const t = types.find(x => picked?.length === 1 && x.id === picked[0]);
    if (!t) return;
    setTypeForm({ id: t.id, name: t.name, price: String(t.price) });
    setPicked(null);
  };

  const removePicked = async () => {
    if (!picked?.length) return;
    const names = types.filter(t => picked.includes(t.id)).map(t => t.name).join('، ');
    if (!(await confirmDelete(picked.length > 1 ? `حذف ${picked.length} أنواع؟` : 'حذف نوع القهوة؟', names))) return;
    try {
      await client.post('/coffee-types/delete', { ids: picked });
      setSel(list => list.filter(x => !picked.includes(x.id)));
      setPicked(null);
      onChanged();
    } catch (err) {
      fail(err, 'تعذر الحذف');
    }
  };

  const memberOptions = members.map(m => ({ value: String(m.id), label: m.position ? `${fullName(m)} (${m.position})` : fullName(m) }));
  const fundOptions = [...funds.map(f => ({ value: String(f.id), label: f.name })), { value: 'none', label: 'بدون صندوق' }];
  const pick = (k: Kind) => { setKind(k); setTried(false); setPicking(false); };

  if (picking) {
    return createPortal(
      <div className="eq-dialog-overlay eq-steps" onClick={onClose}>
        <div key="kind" className="eq-dialog-content form-dialog tc-dialog eq-step" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
          <div className="eq-dialog-header">
            <div className="eq-dialog-title-wrapper">
              <Coffee size={24} className="eq-dialog-icon" />
              <h2>{editing ? 'تعديل العملية' : 'عملية جديدة'}</h2>
            </div>
            <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
          </div>
          <div className="eq-dialog-body">
            <div className="eq-kinds">
              {KINDS.map(k => (
                <button key={k.value} type="button" onClick={() => pick(k.value)}>
                  <span><k.icon size={30} /></span>
                  <strong>{k.label}</strong>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className="eq-dialog-overlay eq-steps" onClick={onClose}>
      <div key="details" className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <button type="button" className="eq-close-btn" onClick={() => setPicking(true)} aria-label="رجوع"><ArrowRight size={22} /></button>
            <h2>{editing ? 'تعديل ' : ''}{KINDS.find(k => k.value === kind)!.label}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>

        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <CustomDropdown label="العضو" value={memberId} options={memberOptions} onChange={setMemberId} placeholder="اختر العضو" error={tried ? errors.member : null} />

            {kind === 'transport' ? (
              <div className="tc-field">
                <label>سعر النقل (د.ج)</label>
                <input type="number" inputMode="decimal" min="0" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" />
                {tried && errors.amount && <small className="tc-err">{errors.amount}</small>}
              </div>
            ) : (
              <div className="tc-field">
                <div className="tc-types-head">
                  <label>نوع القهوة</label>
                  {canManage && !typeForm && !picked && (
                    <button type="button" className="tc-link" onClick={() => setTypeForm({ id: 0, name: '', price: '' })}><Plus size={15} /> نوع جديد</button>
                  )}
                </div>

                {picked && (
                  <div className="tc-pick-bar">
                    <span>{picked.length} محدد</span>
                    {picked.length === 1 && <button type="button" onClick={editPicked}><Pencil size={15} /> تعديل</button>}
                    <button type="button" className="danger" onClick={removePicked}><Trash2 size={15} /> حذف</button>
                    <button type="button" className="tc-icon" onClick={() => setPicked(null)} title="إلغاء"><X size={16} /></button>
                  </div>
                )}

                {typeForm && (
                  <div className="tc-type-form">
                    <input autoFocus placeholder="الاسم" value={typeForm.name} onChange={e => setTypeForm({ ...typeForm, name: e.target.value })} />
                    <input type="number" inputMode="decimal" min="0" placeholder="السعر" value={typeForm.price} onChange={e => setTypeForm({ ...typeForm, price: e.target.value })} />
                    <button type="button" className="tc-icon ok" onClick={saveType} title="حفظ"><Check size={18} /></button>
                    <button type="button" className="tc-icon" onClick={() => setTypeForm(null)} title="إلغاء"><X size={18} /></button>
                  </div>
                )}

                {types.length === 0 ? (
                  <p className="tc-empty">لا توجد أنواع</p>
                ) : (
                  <div className="tc-types">
                    {types.map(t => {
                      const on = picked ? picked.includes(t.id) : sel.some(x => x.id === t.id);
                      return (
                        <div
                          key={t.id}
                          className={`tc-type ${on ? 'on' : ''} ${picked ? 'picking' : ''}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => tapType(t)}
                          onKeyDown={e => { if (e.key === 'Enter') tapType(t); }}
                          onPointerDown={() => startPress(t)}
                          onPointerUp={endPress}
                          onPointerLeave={endPress}
                          onPointerCancel={endPress}
                          onContextMenu={e => e.preventDefault()}
                        >
                          {picked && on && <CheckCircle2 size={16} className="tc-type-check" />}
                          <Coffee size={18} />
                          <strong>{t.name}</strong>
                          <span>{moneyText(t.price)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
                {tried && errors.type && <small className="tc-err">{errors.type}</small>}

                {chosen.map(c => (
                  <div className="tc-qty" key={c.type.id}>
                    <label>{chosen.length > 1 ? c.type.name : 'الكمية'}</label>
                    <div className="tc-stepper">
                      <button type="button" onClick={() => setQty(c.type.id, c.qty + 1)} aria-label="أكثر"><Plus size={18} /></button>
                      <b>{c.qty}</b>
                      <button type="button" onClick={() => setQty(c.type.id, c.qty - 1)} disabled={c.qty <= 1} aria-label="أقل"><Minus size={18} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {funds.length > 0 && (
              <CustomDropdown label={kind === 'transport' ? 'يُدفع من الصندوق' : 'يدخل إلى الصندوق'} value={fundId} options={fundOptions} onChange={setFundId} />
            )}

            <div className="tc-total">
              <span>المجموع</span>
              <b>{moneyText(total)}</b>
            </div>

            <div className="tc-paid-switch">
              <button type="button" className={isPaid ? 'on done' : ''} onClick={() => setIsPaid(true)}><CheckCircle2 size={17} /> خالص</button>
              <button type="button" className={!isPaid ? 'on owed' : ''} onClick={() => setIsPaid(false)}><Clock size={17} /> غير خالص</button>
            </div>
          </div>

          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Save size={18} />}
              تأكيد
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
