import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, CheckCircle, Clock, XCircle, FileText, Edit2, CreditCard, UploadCloud, BarChart3, DollarSign, Wallet, TrendingDown } from 'lucide-react';
import './AdvertisersContractsTab.css'; // Reusing styles
import { DateInput } from '../../../shared/DateInput';

interface Advertiser {
  id: string;
  name: string;
  phone: string;
}

interface Ad {
  id: string;
  name: string;
  advertiserId?: string;
  advertiserName?: string;
  phone?: string;
  date: string;
  time: string;
  price: number;
  paid: number;
  document?: string;
  paymentAgreementDate?: string;
}

const mockAdvertisers: Advertiser[] = [
  { id: '1', name: 'شركة الأمل', phone: '0555123456' },
  { id: '2', name: 'مؤسسة التقنية', phone: '0666987654' },
];

const mockAds: Ad[] = [
  {
    id: '1',
    name: 'إعلان صفحة رئيسية',
    advertiserId: '1',
    date: '2026-08-15',
    time: '14:00',
    price: 50000,
    paid: 50000,
  }
];

export const AdsTab: React.FC = () => {
  const { t } = useTranslation();
  const [ads, setAds] = useState<Ad[]>(mockAds);
  const [advertisers] = useState<Advertiser[]>(mockAdvertisers);

  const [isAddAdOpen, setIsAddAdOpen] = useState(false);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [payingAd, setPayingAd] = useState<Ad | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');

  // Form State
  const [adName, setAdName] = useState('');
  const [isRegistered, setIsRegistered] = useState(true);
  const [selectedAdvId, setSelectedAdvId] = useState('');
  const [newAdvName, setNewAdvName] = useState('');
  const [newAdvPhone, setNewAdvPhone] = useState('');
  
  const [adDate, setAdDate] = useState('');
  const [adTime, setAdTime] = useState('');
  const [adPrice, setAdPrice] = useState('');
  const [adPaid, setAdPaid] = useState('');
  const [adAgreementDate, setAdAgreementDate] = useState('');
  const [adDoc, setAdDoc] = useState<File | null>(null);

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adName || !adDate || !adTime || !adPrice || !adPaid) return alert(t('ads.please_fill'));
    if (isRegistered && !selectedAdvId) return alert(t('ads.please_select_adv'));
    if (!isRegistered && (!newAdvName || !newAdvPhone)) return alert(t('ads.please_enter_adv_details'));

    if (editingAdId) {
      setAds(prev => prev.map(ad => {
        if (ad.id === editingAdId) {
          const updatedAd: Ad = {
            ...ad,
            name: adName,
            date: adDate,
            time: adTime,
            price: parseFloat(adPrice),
            paid: parseFloat(adPaid),
            paymentAgreementDate: adAgreementDate || undefined,
            document: adDoc ? adDoc.name : ad.document, // Keep old document if not replaced
          };
          if (isRegistered) {
            updatedAd.advertiserId = selectedAdvId;
            updatedAd.advertiserName = undefined;
            updatedAd.phone = undefined;
          } else {
            updatedAd.advertiserId = undefined;
            updatedAd.advertiserName = newAdvName;
            updatedAd.phone = newAdvPhone;
          }
          return updatedAd;
        }
        return ad;
      }));
    } else {
      const newAd: Ad = {
        id: Math.random().toString(),
        name: adName,
        date: adDate,
        time: adTime,
        price: parseFloat(adPrice),
        paid: parseFloat(adPaid),
        paymentAgreementDate: adAgreementDate || undefined,
        document: adDoc ? adDoc.name : undefined,
      };

      if (isRegistered) {
        newAd.advertiserId = selectedAdvId;
      } else {
        newAd.advertiserName = newAdvName;
        newAd.phone = newAdvPhone;
      }

      setAds([...ads, newAd]);
    }
    
    setIsAddAdOpen(false);
    setEditingAdId(null);
    
    // Reset
    setAdName('');
    setIsRegistered(true);
    setSelectedAdvId('');
    setNewAdvName('');
    setNewAdvPhone('');
    setAdDate('');
    setAdTime('');
    setAdPrice('');
    setAdPaid('');
    setAdAgreementDate('');
    setAdDoc(null);
  };

  const openEditAd = (ad: Ad) => {
    setEditingAdId(ad.id);
    setAdName(ad.name);
    
    if (ad.advertiserId) {
      setIsRegistered(true);
      setSelectedAdvId(ad.advertiserId);
      setNewAdvName('');
      setNewAdvPhone('');
    } else {
      setIsRegistered(false);
      setSelectedAdvId('');
      setNewAdvName(ad.advertiserName || '');
      setNewAdvPhone(ad.phone || '');
    }
    
    setAdDate(ad.date);
    setAdTime(ad.time);
    setAdPrice(ad.price.toString());
    setAdPaid(ad.paid.toString());
    setAdAgreementDate(ad.paymentAgreementDate || '');
    setAdDoc(null);
    setIsAddAdOpen(true);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingAd || !paymentAmount) return;
    
    const amount = parseFloat(paymentAmount);
    setAds(prev => prev.map(a => 
      a.id === payingAd.id ? { ...a, paid: a.paid + amount } : a
    ));
    setPayingAd(null);
    setPaymentAmount('');
  };

  const getStatus = (price: number, paid: number) => {
    if (paid >= price) return { label: t('ads.paid'), class: 'paid', icon: <CheckCircle size={16} /> };
    if (paid > 0 && paid < price) return { label: t('ads.partial'), class: 'partial', icon: <Clock size={16} /> };
    return { label: t('ads.unpaid'), class: 'unpaid', icon: <Clock size={16} /> };
  };

  const totalAds = ads.length;
  const totalRevenue = ads.reduce((sum, ad) => sum + ad.price, 0);
  const totalPaid = ads.reduce((sum, ad) => sum + ad.paid, 0);
  const totalRemaining = totalRevenue - totalPaid;

  return (
    <div className="ac-tab fade-in">
      {/* Statistics Section */}
      <div className="ac-stats-grid">
        <div className="ac-stat-card fade-in">
          <div className="ac-stat-icon">
            <BarChart3 size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('ads.total_ads')}</span>
            <span className="ac-stat-value">{totalAds}</span>
          </div>
        </div>
        <div className="ac-stat-card fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="ac-stat-icon" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}>
            <DollarSign size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('ads.total_revenue')}</span>
            <span className="ac-stat-value">{totalRevenue.toLocaleString('en-US')} {t('common.dzd')}</span>
          </div>
        </div>
        <div className="ac-stat-card fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="ac-stat-icon" style={{ color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)' }}>
            <Wallet size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('ads.total_paid')}</span>
            <span className="ac-stat-value">{totalPaid.toLocaleString('en-US')} {t('common.dzd')}</span>
          </div>
        </div>
        <div className="ac-stat-card fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="ac-stat-icon" style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' }}>
            <TrendingDown size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('ads.total_remaining')}</span>
            <span className="ac-stat-value">{totalRemaining.toLocaleString('en-US')} {t('common.dzd')}</span>
          </div>
        </div>
      </div>

      <div className="ac-header-actions">
        <h2 style={{ margin: 0 }}>{t('ads.page_title')}</h2>
        <div className="add-actions">
          <button className="primary-btn" onClick={() => setIsAddAdOpen(true)}>
            <Plus size={18} />
            {t('ads.add_ad')}
          </button>
        </div>
      </div>

      <div className="table-wrapper fade-in">
        <table className="ac-table">
          <thead>
            <tr>
              <th>{t('ads.ad_name')}</th>
              <th>{t('ads.advertiser')}</th>
              <th>{t('ads.date_time')}</th>
              <th>{t('ads.price_paid')}</th>
              <th>{t('ads.payment_status')}</th>
              <th>{t('ads.agreement_date')}</th>
              <th>{t('ads.document')}</th>
              <th>{t('ads.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {ads.map(ad => {
              let advName = ad.advertiserName;
              let advPhone = ad.phone;
              if (ad.advertiserId) {
                const adv = advertisers.find(a => a.id === ad.advertiserId);
                if (adv) {
                  advName = adv.name;
                  advPhone = adv.phone;
                }
              }

              const status = getStatus(ad.price, ad.paid);

              return (
                <tr key={ad.id}>
                  <td><span className="td-primary">{ad.name}</span></td>
                  <td>
                    <div className="td-stack">
                      <span className="td-primary">{advName}</span>
                      <span className="td-secondary">{advPhone}</span>
                    </div>
                  </td>
                  <td>
                    <div className="td-stack">
                      <span className="td-primary">{ad.date}</span>
                      <span className="td-secondary">{ad.time}</span>
                    </div>
                  </td>
                  <td>
                    <div className="td-stack">
                      <span className="td-primary">{ad.price.toLocaleString('en-US')} {t('common.dzd')}</span>
                      <span className="td-secondary" style={{ color: '#10b981' }}>{t('ads.paid')}: {ad.paid.toLocaleString('en-US')} {t('common.dzd')}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${status.class}`}>
                      {status.icon} {status.label}
                    </span>
                  </td>
                  <td>
                    {ad.paymentAgreementDate ? (
                      <span className="agreement-date">{ad.paymentAgreementDate}</span>
                    ) : (
                      <span className="td-secondary">-</span>
                    )}
                  </td>
                  <td>
                    {ad.document ? (
                      <button className="icon-btn" title={t('ads.view_doc')}>
                        <FileText size={18} />
                      </button>
                    ) : (
                      <span className="td-secondary">-</span>
                    )}
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="icon-btn edit-btn" title={t('ads.edit_ad')} onClick={() => openEditAd(ad)}>
                        <Edit2 size={16} />
                      </button>
                      {ad.paid < ad.price && (
                        <button 
                          className="icon-btn pay-btn" 
                          title={t('ads.pay_remainder')}
                          onClick={() => {
                            setPayingAd(ad);
                            setPaymentAmount((ad.price - ad.paid).toString());
                          }}
                        >
                          <CreditCard size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {ads.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '24px' }}>{t('ads.no_ads')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Ad Modal */}
      {isAddAdOpen && (
        <div className="modal-overlay" onClick={() => setIsAddAdOpen(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleAddAd}>
              <div className="modal-header">
                <h3>{editingAdId ? t('ads.edit_ad') : t('ads.add_ad')}</h3>
                <button type="button" className="close-btn" onClick={() => setIsAddAdOpen(false)}><XCircle size={20} /></button>
              </div>
              <div className="modal-body form-grid">
                
                <div className="form-group full-width">
                  <label>{t('ads.ad_name')}</label>
                  <input type="text" value={adName} onChange={e => setAdName(e.target.value)} required />
                </div>

                <div className="form-group full-width" style={{ flexDirection: 'row', gap: '16px', alignItems: 'center' }}>
                  <label style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="radio" checked={isRegistered} onChange={() => setIsRegistered(true)} />
                    {t('ads.registered_adv')}
                  </label>
                  <label style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="radio" checked={!isRegistered} onChange={() => setIsRegistered(false)} />
                    {t('ads.unregistered_adv')}
                  </label>
                </div>

                {isRegistered ? (
                  <div className="form-group full-width">
                    <label>{t('ads.advertiser')}</label>
                    <select value={selectedAdvId} onChange={e => setSelectedAdvId(e.target.value)} required={isRegistered}>
                      <option value="">{t('ads.select_adv')}</option>
                      {advertisers.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>
                ) : (
                  <>
                    <div className="form-group">
                      <label>{t('ads.adv_name')}</label>
                      <input type="text" value={newAdvName} onChange={e => setNewAdvName(e.target.value)} required={!isRegistered} />
                    </div>
                    <div className="form-group">
                      <label>{t('ads.adv_phone')}</label>
                      <input type="text" value={newAdvPhone} onChange={e => setNewAdvPhone(e.target.value)} required={!isRegistered} />
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label>{t('ads.date')}</label>
                  <DateInput type="date" value={adDate} onChange={e => setAdDate(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('ads.time')}</label>
                  <DateInput type="time" value={adTime} onChange={e => setAdTime(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('ads.price')}</label>
                  <input type="number" value={adPrice} onChange={e => setAdPrice(e.target.value)} required min="0" />
                </div>

                <div className="form-group">
                  <label>{t('ads.paid_amount')}</label>
                  <input type="number" value={adPaid} onChange={e => setAdPaid(e.target.value)} required min="0" />
                </div>

                <div className="form-group">
                  <label>{t('ads.agreement_date_label')}</label>
                  <DateInput type="date" value={adAgreementDate} onChange={e => setAdAgreementDate(e.target.value)} />
                </div>

                <div className="form-group full-width">
                  <label>{t('ads.doc_label')}</label>
                  <div className="custom-file-upload">
                    <input type="file" id="adDoc" onChange={e => setAdDoc(e.target.files?.[0] || null)} />
                    <label htmlFor="adDoc" className="file-label">
                      <UploadCloud size={24} />
                      <span>{adDoc ? adDoc.name : t('ads.choose_file')}</span>
                    </label>
                  </div>
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setIsAddAdOpen(false)}>{t('ads.cancel')}</button>
                <button type="submit" className="primary-btn">{editingAdId ? t('ads.save_edit') : t('ads.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Ad Modal */}
      {payingAd && (
        <div className="modal-overlay" onClick={() => setPayingAd(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <form onSubmit={handlePaySubmit}>
              <div className="modal-header">
                <h3>{t('ads.pay_remainder')} - {payingAd.name}</h3>
                <button type="button" className="close-btn" onClick={() => setPayingAd(null)}><XCircle size={20} /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>{t('ads.amount_to_pay')}</label>
                  <input 
                    type="number" 
                    value={paymentAmount} 
                    onChange={e => setPaymentAmount(e.target.value)} 
                    required 
                    min="1"
                    max={payingAd.price - payingAd.paid}
                  />
                  <small className="help-text">{t('ads.total_remaining_amount')}: {(payingAd.price - payingAd.paid).toLocaleString('en-US')} {t('common.dzd')}</small>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setPayingAd(null)}>{t('ads.cancel')}</button>
                <button type="submit" className="primary-btn">{t('ads.confirm_pay')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
