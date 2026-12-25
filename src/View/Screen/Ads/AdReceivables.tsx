import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, HandCoins, Phone, Tv, Newspaper, Megaphone } from 'lucide-react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { useCan } from '../../../core/functions/useCan';
import { StateIcon } from '../../widget/StateIcon';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import { AdPayDialog } from './AdPayDialog';
import { fail, leftOf, money, TYPE_LABEL, type Ad, type FundLite } from './adsModel';
import '../Equipment/Equipment.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../../Mobile/MobileTasks/MobileTasks.css';
import '../../Mobile/MobileEquipment/MobileEquipment.css';
import '../TransportCoffee/TransportCoffee.css';
import './Ads.css';

/**
 * «مستحقات غير مستلمة» (on the debts page): what the advertisers still owe — each ad with something left to pay, the
 * total on top; a long press: «دفع» (the payment goes into a fund, with «المداخيل»)
 */
export const AdReceivables: React.FC<{ mobile: boolean; query: string }> = ({ mobile, query }) => {
  const can = useCan();
  const canPay = can('ads', 'pay') || can('ads', 'edit');
  const [items, setItems] = useState<Ad[]>([]);
  const [funds, setFunds] = useState<FundLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<Ad | null>(null);
  const select = useTaskSelection(canPay);

  const load = useCallback(async () => {
    try {
      const res = await client.get('/ads/receivables');
      setItems(res.data.data || []);
      setFunds(res.data.funds || []);
    } catch (e) {
      fail(e, 'تعذر تحميل المستحقات');
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the first load
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    window.addEventListener(DATA_CHANGED, load);
    return () => window.removeEventListener(DATA_CHANGED, load);
  }, [load]);

  const q = query.trim().toLowerCase();
  const list = items.filter(a => leftOf(a) > 0 && (!q || [a.name, a.phone, a.legal_rep].some(v => (v || '').toLowerCase().includes(q))));
  const total = list.reduce((s, a) => s + leftOf(a), 0);

  const pickBar = (
    <TaskSelectionBar
      s={select}
      tasks={list}
      mobile={mobile}
      of="ads"
      iconsOnly
      extra={ids => {
        const one = ids.length === 1 ? items.find(a => a.id === ids[0]) : null;
        return one && canPay ? [{ key: 'pay', label: 'دفع', icon: HandCoins, tone: 'tc-pay', onClick: () => setPaying(one) }] : [];
      }}
    />
  );
  const icon = (a: Ad, size: number) => (a.type === 'newspaper' ? <Newspaper size={size} /> : <Tv size={size} />);

  if (loading && !items.length) {
    return mobile ? <MobileLoader text="جاري التحميل..." /> : (
      <div className="loading-container">
        <div className="premium-loader"><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-ring"></div><Megaphone size={24} className="loader-icon" /></div>
        <p>جاري التحميل...</p>
      </div>
    );
  }

  return (
    <div className="ad-recv">
      <div className="ad-recv-total">
        <span><HandCoins size={18} /> مستحقات غير مستلمة</span>
        <b>{money(total)}</b>
        <small>{list.length} إشهار</small>
      </div>

      {list.length === 0 ? <StateIcon /> : mobile ? (
        <div className="meq-list">
          {list.map(a => {
            const on = select.picked(a);
            return (
              <article key={a.id} className={`meq-op tc-op-row ${on ? 'picked tsk-picked' : ''}`} {...select.rowProps(a, () => {})}>
                <div className="meq-op-top">
                  <span className={`ad-thumb ${a.type}`} style={{ width: 42, height: 42 }}>{on ? <CheckCircle2 size={19} /> : icon(a, 19)}</span>
                  <span className="meq-op-text">
                    <strong>{a.name}</strong>
                    <small>{TYPE_LABEL[a.type]}{a.phone && <> · <Phone size={11} /> <span dir="ltr">{a.phone}</span></>}</small>
                  </span>
                  <span className="tc-op-side">
                    <b className="ad-price">{money(leftOf(a))}</b>
                    <small className="ad-recv-of">من {money(a.price)}</small>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="table-pagination-wrapper">
          <div className="users-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>العميل</th>
                  <th>النوع</th>
                  <th>الهاتف</th>
                  <th>السعر</th>
                  <th>المستلم</th>
                  <th>الباقي</th>
                </tr>
              </thead>
              <tbody>
                {list.map(a => (
                  <tr key={a.id} className={`tc-op-row ${select.picked(a) ? 'tc-row-picked tsk-picked' : ''}`} {...select.rowProps(a, () => {})}>
                    <td data-label="العميل">
                      <div className="ad-name-cell">
                        {select.picked(a) ? <CheckCircle2 size={18} className="tc-row-check" /> : <span className={`ad-thumb ${a.type}`} style={{ width: 38, height: 38 }}>{icon(a, 17)}</span>}
                        <span><strong>{a.name}</strong>{a.legal_rep && <small>{a.legal_rep}</small>}</span>
                      </div>
                    </td>
                    <td data-label="النوع"><span className={`tc-badge ad-type ${a.type}`}>{icon(a, 14)} {TYPE_LABEL[a.type]}</span></td>
                    <td data-label="الهاتف" dir="ltr" className="ad-ltr">{a.phone || '—'}</td>
                    <td data-label="السعر">{money(a.price)}</td>
                    <td data-label="المستلم">{money(a.paid)}</td>
                    <td data-label="الباقي"><span className="tc-paid-state owed">{money(leftOf(a))}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {paying && <AdPayDialog key={paying.id} ad={paying} funds={funds} onClose={() => setPaying(null)} onChanged={load} />}
      {pickBar}
    </div>
  );
};
