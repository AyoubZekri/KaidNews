import React, { useState } from 'react';
import { X, Loader2, HandCoins, Wallet } from 'lucide-react';
import client from '../../../core/api/client';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { CurrencyInput } from '../../widget/CurrencyInput';
import { AppSelect } from '../../shared/FormBits';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { fail, leftOf, money, TYPE_LABEL, type Ad, type FundLite } from './adsModel';

/**
 * A payment received on an advertisement: what is left, half or a quarter of it, or any amount up to it; it goes into
 * the fund chosen as a deposit (counted with «المداخيل»)
 */
export const AdPayDialog: React.FC<{ ad: Ad; funds: FundLite[]; onClose: () => void; onChanged: () => void }> = ({ ad, funds, onClose, onChanged }) => {
  const mobile = useIsMobile();
  const [fundId, setFundId] = useState(funds.length === 1 ? String(funds[0].id) : '');
  const left = leftOf(ad);
  const [amount, setAmount] = useState(String(Math.floor(left)));
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const value = Number(amount) || 0;
  const fundError = !fundId ? (funds.length ? 'اختر الصندوق' : 'لا يوجد صندوق، أضف صندوقاً أولاً') : null;
  const error = value <= 0 ? 'اكتب المبلغ' : value > left + 0.005 ? 'المبلغ أكبر من الباقي' : null;
  const quick = [
    { label: 'كل الباقي', v: Math.floor(left) },
    { label: 'النصف', v: Math.floor(left / 2) },
    { label: 'الربع', v: Math.floor(left / 4) },
  ];

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (error || fundError) return;
    setSaving(true);
    try {
      await client.post('/ads/pay', { id: ad.id, amount: value, fund_id: Number(fundId) });
      showSnackbar('تم', `تم دفع ${money(value)}`, '#10b981');
      onChanged();
      onClose();
    } catch (err) {
      fail(err, 'تعذر الدفع');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog ad-pay-dialog" onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <HandCoins size={24} className="eq-dialog-icon" />
            <h2>دفع <span className="ad-dlg-type">{TYPE_LABEL[ad.type]}</span></h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button"><X size={24} /></button>
        </div>
        <form onSubmit={save} className="eq-dialog-form" noValidate>
          <div className="eq-dialog-body tc-form">
            <strong className="ad-pay-name">{ad.name}</strong>
            <div className="ad-pay-head">
              <span><small>السعر</small><b>{money(ad.price)}</b></span>
              <span><small>المدفوع</small><b className="paid">{money(ad.paid)}</b></span>
              <span><small>الباقي</small><b className="left">{money(left)}</b></span>
            </div>
            <div className="tc-field">
              <label>المبلغ</label>
              <CurrencyInput className="ad-money big" inputMode="numeric" value={amount} onChangeValue={setAmount} autoFocus placeholder="0,00" />
              {tried && error && <small className="tc-err">{error}</small>}
            </div>
            <div className="ad-pay-quick">
              {quick.map(q => (
                <button key={q.label} type="button" className={q.v === value ? 'on' : ''} onClick={() => setAmount(String(q.v))}>
                  <b>{q.label}</b><small>{money(q.v)}</small>
                </button>
              ))}
            </div>
            <div className="tc-field">
              <AppSelect
                mobile={mobile}
                label="اختر الصندوق"
                icon={Wallet}
                value={fundId}
                options={funds.map(f => ({ value: String(f.id), label: f.name }))}
                onChange={setFundId}
                placeholder="اختر"
              />
              {tried && fundError && <small className="tc-err">{fundError}</small>}
            </div>
          </div>
          <div className="eq-dialog-footer">
            <button type="button" className="eq-btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="eq-btn-save" disabled={saving}>
              {saving ? <Loader2 size={18} className="tc-spin" /> : <HandCoins size={18} />}
              دفع
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
