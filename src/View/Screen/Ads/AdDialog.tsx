import React, { useRef, useState } from 'react';
import { X, Loader2, Save, Megaphone, Paperclip, Trash2, Wallet } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { PickerField } from '../../shared/PickerField';
import { CurrencyInput } from '../../widget/CurrencyInput';
import '../Feedback/Feedback.css';
import { fail, fileName, TYPE_LABEL, TYPES, type Ad, type AdType, type FundLite } from './adsModel';
import { AppSelect } from '../../shared/FormBits';
import { useIsMobile } from '../../../core/functions/useIsMobile';

/**
 * A new advertisement (or one changed): audiovisual — its client, legal representative, address, phone, email,
 * contract's end; newspaper — its picture or file, client, phone; both their price and what was paid. The type is chosen before
 * (AdTypePicker) and stays.
 */
export const AdDialog: React.FC<{ editing?: Ad | null; type?: AdType; funds: FundLite[]; onClose: () => void; onChanged: () => void }> = ({ editing, type: given, funds, onClose, onChanged }) => {
  const mobile = useIsMobile();
  // A new one with something paid: the fund it came into (an income)
  const [fundId, setFundId] = useState(funds.length === 1 ? String(funds[0].id) : '');
  const type: AdType = editing?.type ?? given ?? 'audiovisual';
  const [f, setF] = useState({
    name: editing?.name ?? '',
    legal_rep: editing?.legal_rep ?? '',
    address: editing?.address ?? '',
    phone: editing?.phone ?? '',
    email: editing?.email ?? '',
    contract_end: editing?.contract_end ?? '',
    price: editing ? String(editing.price) : '',
    paid: editing?.paid != null ? String(editing.paid) : '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const av = type === 'audiovisual';
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF(x => ({ ...x, [k]: e.target.value }));
  const kept = !removeImage && editing?.image;
  const overPaid = f.paid !== '' && f.price !== '' && Number(f.paid) > Number(f.price);
  // Changed afterwards only by «دفع»
  const paidLocked = !!editing;
  const needFund = !editing && Number(f.paid) > 0;
  const fundError = needFund && !fundId ? (funds.length ? 'اختر الصندوق' : 'لا يوجد صندوق، أضف صندوقاً أولاً') : null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!f.name.trim() || f.price === '' || overPaid || fundError) return;
    setSaving(true);
    try {
      const form = new FormData();
      if (editing) form.append('id', String(editing.id));
      else form.append('type', type);
      form.append('name', f.name.trim());
      form.append('phone', f.phone.trim());
      form.append('price', f.price);
      if (!editing) {
        form.append('paid', f.paid === '' ? '0' : f.paid);
        if (needFund) form.append('fund_id', fundId);
      }
      if (av) {
        form.append('legal_rep', f.legal_rep.trim());
        form.append('address', f.address.trim());
        form.append('email', f.email.trim());
        if (f.contract_end) form.append('contract_end', f.contract_end);
      } else {
        if (file) form.append('image', file);
        else if (removeImage) form.append('remove_image', '1');
      }
      // multipart: the client's default (JSON) would drop the file
      await client.post(editing ? '/ads/update' : '/ads/create', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      showSnackbar('تم', editing ? 'تم التعديل' : 'تمت الإضافة', '#10b981');
      onChanged();
      onClose();
    } catch (err) {
      fail(err, 'تعذر الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const field = (label: string, k: keyof typeof f, props: React.InputHTMLAttributes<HTMLInputElement> = {}, err?: string | false) => (
    <div className="tc-field">
      <label>{label}</label>
      <input value={f[k]} onChange={set(k)} {...props} />
      {err && <small className="tc-err">{err}</small>}
    </div>
  );

  // An amount, written 1.250.000,00 as it is typed
  const amount = (label: string, k: 'price' | 'paid', err?: string | false) => (
    <div className="tc-field">
      <label>{label}</label>
      <CurrencyInput className="ad-money" inputMode="numeric" value={f[k]} onChangeValue={v => setF(x => ({ ...x, [k]: v }))} placeholder="0,00" disabled={k === 'paid' && paidLocked} />
      {err && <small className="tc-err">{err}</small>}
    </div>
  );

  const fundField = (
    <div className="tc-field">
      <AppSelect
        mobile={mobile}
        label="اختر الصندوق"
        icon={Wallet}
        value={fundId}
        options={funds.map(x => ({ value: String(x.id), label: x.name }))}
        onChange={setFundId}
        placeholder="اختر"
      />
      {tried && fundError && <small className="tc-err">{fundError}</small>}
    </div>
  );

  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <Megaphone size={24} className="eq-dialog-icon" />
            <h2>{editing ? 'تعديل الإشهار' : 'إشهار جديد'} <span className="ad-dlg-type">{TYPE_LABEL[type]}</span></h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>
        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">

            {av ? (
              <>
                {field('الاسم / المؤسسة', 'name', { autoFocus: true }, tried && !f.name.trim() && 'أدخل الاسم أو المؤسسة')}
                {field('الممثل القانوني', 'legal_rep')}
                {field('العنوان', 'address')}
                <div className="ad-row">
                  {field('الهاتف', 'phone', { type: 'tel', inputMode: 'tel', dir: 'ltr' })}
                  {field('البريد الإلكتروني', 'email', { type: 'email', dir: 'ltr' })}
                </div>
                <div className="tc-field">
                  <label>تاريخ انتهاء العقد</label>
                  <PickerField type="date" value={f.contract_end} onChange={v => setF(x => ({ ...x, contract_end: v }))} aria-label="تاريخ انتهاء العقد" />
                </div>
                <div className="ad-row">
                  {amount('سعر العقد', 'price', tried && f.price === '' && 'أدخل السعر')}
                  {amount('المبلغ المدفوع', 'paid', overPaid && 'أكبر من السعر')}
                </div>
                {needFund && fundField}
              </>
            ) : (
              <>
                <input ref={input} type="file" hidden accept="image/*,application/pdf" onChange={e => { setFile(e.target.files?.[0] || null); setRemoveImage(false); e.target.value = ''; }} />
                {file || kept ? (
                  <div className="fb-file">
                    <Paperclip size={16} /><span>{file ? file.name : fileName(editing?.image)}</span>
                    <button type="button" className="tc-icon" onClick={() => { setFile(null); if (editing?.image) setRemoveImage(true); }} title="إزالة"><Trash2 size={16} /></button>
                  </div>
                ) : (
                  <button type="button" className="fb-attach" onClick={() => input.current?.click()}><Paperclip size={16} /> إرفاق صورة أو ملف</button>
                )}
                {field('اسم العميل', 'name', { autoFocus: true }, tried && !f.name.trim() && 'أدخل اسم العميل')}
                {field('رقم الهاتف', 'phone', { type: 'tel', inputMode: 'tel', dir: 'ltr' })}
                <div className="ad-row">
                  {amount('السعر', 'price', tried && f.price === '' && 'أدخل السعر')}
                  {amount('المبلغ المدفوع', 'paid', overPaid && 'أكبر من السعر')}
                </div>
                {needFund && fundField}
              </>
            )}
          </div>
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <Save size={18} />}
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/** First of a new one: which kind (audiovisual or newspaper); its form opens next */
export const AdTypePicker: React.FC<{ onPick: (t: AdType) => void; onClose: () => void }> = ({ onPick, onClose }) => (
  <div className="eq-dialog-overlay" onClick={onClose}>
    <div className="eq-dialog-content form-dialog tc-dialog ad-pick-dialog" onClick={e => e.stopPropagation()}>
      <div className="eq-dialog-header">
        <div className="eq-dialog-title-wrapper">
          <Megaphone size={24} className="eq-dialog-icon" />
          <h2>إشهار جديد</h2>
        </div>
        <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
      </div>
      <div className="eq-dialog-body">
        <div className="ad-pick">
          {TYPES.map(t => (
            <button key={t.value} type="button" className={`ad-pick-opt ${t.value}`} onClick={() => onPick(t.value)}>
              <span className="ad-pick-icon"><t.icon size={30} /></span>
              <strong>{t.label}</strong>
            </button>
          ))}
        </div>
      </div>
    </div>
  </div>
);
