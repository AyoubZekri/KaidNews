import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit2, CreditCard, CheckCircle, Clock, XCircle, UploadCloud, Users, FileText, DollarSign, TrendingDown } from 'lucide-react';
import './AdvertisersContractsTab.css';
import { DateInput } from '../../../shared/DateInput';

interface Advertiser {
  id: string;
  name: string;
  phone: string;
}

interface Contract {
  id: string;
  advertiserId: string;
  name: string; // Contract name or campaign name
  phone: string; // Can be specific to the contract contact
  startDate: string;
  endDate: string;
  price: number;
  paid: number;
  paymentAgreementDate?: string; // تاريخ التفاهم عن الدفع
}

const mockAdvertisers: Advertiser[] = [
  { id: '1', name: 'شركة الأمل', phone: '0555123456' },
  { id: '2', name: 'مؤسسة التقنية', phone: '0666987654' },
];

const mockContracts: Contract[] = [
  {
    id: '1',
    advertiserId: '1',
    name: 'حملة الصيف',
    phone: '0555123456',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    price: 50000,
    paid: 50000,
  },
  {
    id: '2',
    advertiserId: '2',
    name: 'رعاية المؤتمر',
    phone: '0666987654',
    startDate: '2026-09-01',
    endDate: '2026-09-10',
    price: 20000,
    paid: 10000,
    paymentAgreementDate: '2026-09-15',
  },
  {
    id: '3',
    advertiserId: '1',
    name: 'إعلان جانبي',
    phone: '0555123456',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    price: 120000,
    paid: 0,
    paymentAgreementDate: '2026-02-01',
  },
];

export const AdvertisersContractsTab: React.FC = () => {
  const { t } = useTranslation();
  const [view, setView] = useState<'contracts' | 'advertisers'>('contracts');
  const [advertisers, setAdvertisers] = useState<Advertiser[]>(mockAdvertisers);
  const [contracts, setContracts] = useState<Contract[]>(mockContracts);

  // Modals state
  const [isAddAdvertiserOpen, setIsAddAdvertiserOpen] = useState(false);
  const [isAddContractOpen, setIsAddContractOpen] = useState(false);
  const [editingContractId, setEditingContractId] = useState<string | null>(null);
  const [payingContract, setPayingContract] = useState<Contract | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');

  // Advertiser Form
  const [advName, setAdvName] = useState('');
  const [advPhone, setAdvPhone] = useState('');

  // Contract Form
  const [contractAdvId, setContractAdvId] = useState('');
  const [contractName, setContractName] = useState('');
  const [contractPhone, setContractPhone] = useState('');
  const [contractStart, setContractStart] = useState('');
  const [contractEnd, setContractEnd] = useState('');
  const [contractPrice, setContractPrice] = useState('');
  const [contractPaid, setContractPaid] = useState('');
  const [contractAgreementDate, setContractAgreementDate] = useState('');
  const [contractDoc, setContractDoc] = useState<File | null>(null);

  const handleAddAdvertiser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advName || !advPhone) return alert(t('ads.please_fill'));
    const newAdv: Advertiser = {
      id: Math.random().toString(),
      name: advName,
      phone: advPhone
    };
    setAdvertisers([...advertisers, newAdv]);
    setIsAddAdvertiserOpen(false);
    setAdvName('');
    setAdvPhone('');
  };

  const handleAddContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractAdvId || !contractName || !contractPrice || !contractPaid) return alert(t('ads.please_fill'));
    
    if (editingContractId) {
      setContracts(prev => prev.map(c => 
        c.id === editingContractId ? {
          ...c,
          advertiserId: contractAdvId,
          name: contractName,
          phone: contractPhone,
          startDate: contractStart,
          endDate: contractEnd,
          price: parseFloat(contractPrice),
          paid: parseFloat(contractPaid),
          paymentAgreementDate: contractAgreementDate || undefined
        } : c
      ));
    } else {
      const newContract: Contract = {
        id: Math.random().toString(),
        advertiserId: contractAdvId,
        name: contractName,
        phone: contractPhone,
        startDate: contractStart,
        endDate: contractEnd,
        price: parseFloat(contractPrice),
        paid: parseFloat(contractPaid),
        paymentAgreementDate: contractAgreementDate || undefined
      };
      setContracts([...contracts, newContract]);
    }
    
    setIsAddContractOpen(false);
    setEditingContractId(null);
    
    // Reset
    setContractAdvId('');
    setContractName('');
    setContractPhone('');
    setContractStart('');
    setContractEnd('');
    setContractPrice('');
    setContractPaid('');
    setContractAgreementDate('');
    setContractDoc(null);
  };

  const openEditContract = (contract: Contract) => {
    setEditingContractId(contract.id);
    setContractAdvId(contract.advertiserId);
    setContractName(contract.name);
    setContractPhone(contract.phone);
    setContractStart(contract.startDate);
    setContractEnd(contract.endDate);
    setContractPrice(contract.price.toString());
    setContractPaid(contract.paid.toString());
    setContractAgreementDate(contract.paymentAgreementDate || '');
    setIsAddContractOpen(true);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingContract || !paymentAmount) return;
    
    const amount = parseFloat(paymentAmount);
    setContracts(prev => prev.map(c => 
      c.id === payingContract.id ? { ...c, paid: c.paid + amount } : c
    ));
    setPayingContract(null);
    setPaymentAmount('');
  };

  const getContractStatus = (price: number, paid: number) => {
    if (paid >= price) return { label: t('ads.paid'), class: 'paid', icon: <CheckCircle size={16} /> };
    if (paid > 0 && paid < price) return { label: t('ads.partial'), class: 'partial', icon: <Clock size={16} /> };
    return { label: t('ads.unpaid'), class: 'unpaid', icon: <XCircle size={16} /> };
  };

  const totalAdvertisers = advertisers.length;
  const totalContracts = contracts.length;
  const totalRevenue = contracts.reduce((sum, c) => sum + c.price, 0);
  const totalPaid = contracts.reduce((sum, c) => sum + c.paid, 0);
  const totalRemaining = totalRevenue - totalPaid;

  return (
    <div className="ac-tab fade-in">
      {/* Statistics Section */}
      <div className="ac-stats-grid">
        <div className="ac-stat-card fade-in">
          <div className="ac-stat-icon">
            <Users size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('contracts.total_adv')}</span>
            <span className="ac-stat-value">{totalAdvertisers}</span>
          </div>
        </div>
        <div className="ac-stat-card fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="ac-stat-icon" style={{ color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.1)' }}>
            <FileText size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('contracts.total_contracts')}</span>
            <span className="ac-stat-value">{totalContracts}</span>
          </div>
        </div>
        <div className="ac-stat-card fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="ac-stat-icon" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}>
            <DollarSign size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('contracts.contracts_revenue')}</span>
            <span className="ac-stat-value">{totalRevenue.toLocaleString('en-US')} {t('common.dzd')}</span>
          </div>
        </div>
        <div className="ac-stat-card fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="ac-stat-icon" style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' }}>
            <TrendingDown size={24} />
          </div>
          <div className="ac-stat-info">
            <span className="ac-stat-label">{t('contracts.uncollected')}</span>
            <span className="ac-stat-value">{totalRemaining.toLocaleString('en-US')} {t('common.dzd')}</span>
          </div>
        </div>
      </div>

      <div className="ac-header-actions">
        <div className="view-toggle">
          <button className={view === 'contracts' ? 'active' : ''} onClick={() => setView('contracts')}>{t('contracts.contracts_view')}</button>
          <button className={view === 'advertisers' ? 'active' : ''} onClick={() => setView('advertisers')}>{t('contracts.adv_view')}</button>
        </div>
        
        <div className="add-actions">
          <button className="primary-btn outline" onClick={() => setIsAddAdvertiserOpen(true)}>
            <Plus size={18} /> {t('contracts.add_adv')}
          </button>
          <button className="primary-btn" onClick={() => setIsAddContractOpen(true)}>
            <Plus size={18} /> {t('contracts.add_contract')}
          </button>
        </div>
      </div>

      {view === 'advertisers' && (
        <div className="table-wrapper fade-in">
          <table className="ac-table">
            <thead>
              <tr>
                <th>{t('ads.adv_name')}</th>
                <th>{t('ads.adv_phone')}</th>
                <th>{t('ads.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {advertisers.map(adv => (
                <tr key={adv.id}>
                  <td style={{ fontWeight: 600 }}>{adv.name}</td>
                  <td style={{ textAlign: 'start' }}>
                    <div dir="ltr" style={{ display: 'inline-block' }}>{adv.phone}</div>
                  </td>
                  <td>
                    <button className="icon-btn" title={t('contracts.add_contract_to_adv')} onClick={() => {
                      setContractAdvId(adv.id);
                      setContractPhone(adv.phone);
                      setIsAddContractOpen(true);
                    }}>
                      <Plus size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {advertisers.length === 0 && (
                <tr>
                  <td colSpan={3} className="empty-state">
                    <div className="empty-state-content">
                      <Users size={48} className="empty-icon" />
                      <p>{t('contracts.no_adv')}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {view === 'contracts' && (
        <div className="table-wrapper fade-in">
          <table className="ac-table">
            <thead>
              <tr>
                <th>{t('contracts.contract_name')}</th>
                <th>{t('ads.advertiser')}</th>
                <th>{t('contracts.start_date')}</th>
                <th>{t('contracts.end_date')}</th>
                <th>{t('contracts.total_price')}</th>
                <th>{t('ads.payment_status')}</th>
                <th>{t('ads.agreement_date')}</th>
                <th>{t('ads.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map(c => {
                const adv = advertisers.find(a => a.id === c.advertiserId);
                const status = getContractStatus(c.price, c.paid);
                
                return (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{adv?.name || '-'}</td>
                    <td>{c.startDate}</td>
                    <td>{c.endDate}</td>
                    <td>
                      <div className="td-stack">
                        <span className="td-primary">{c.price.toLocaleString('en-US')} {t('common.dzd')}</span>
                        <span className="td-secondary" style={{ color: '#10b981' }}>{t('ads.paid')}: {c.paid.toLocaleString('en-US')} {t('common.dzd')}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${status.class}`}>
                        {status.icon} {status.label}
                      </span>
                    </td>
                    <td>
                      {c.paymentAgreementDate ? (
                        <span className="agreement-date">{c.paymentAgreementDate}</span>
                      ) : (
                        <span className="td-secondary">-</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <div className="actions-cell">
                          <button className="icon-btn edit-btn" title={t('contracts.edit_adv')} onClick={() => openEditContract(c)}>
                            <Edit2 size={16} />
                          </button>
                        </div>
                        {c.paid < c.price && (
                          <button 
                            className="icon-btn" 
                            title={t('contracts.pay_remainder_title')} 
                            style={{ color: '#10b981' }} 
                            onClick={() => {
                              setPayingContract(c);
                              setPaymentAmount((c.price - c.paid).toString());
                            }}
                          >
                            <CreditCard size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {contracts.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty-state">
                    <div className="empty-state-content">
                      <FileText size={48} className="empty-icon" />
                      <p>{t('contracts.no_contracts')}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}


      {/* Add Advertiser Modal */}
      {isAddAdvertiserOpen && (
        <div className="modal-overlay" onClick={() => setIsAddAdvertiserOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleAddAdvertiser}>
              <div className="modal-header">
                <h3>{t('contracts.add_adv')}</h3>
                <button type="button" className="close-btn" onClick={() => setIsAddAdvertiserOpen(false)}><XCircle size={20} /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>{t('ads.adv_name')}</label>
                  <input type="text" value={advName} onChange={e => setAdvName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>{t('ads.adv_phone')}</label>
                  <input type="text" value={advPhone} onChange={e => setAdvPhone(e.target.value)} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setIsAddAdvertiserOpen(false)}>{t('ads.cancel')}</button>
                <button type="submit" className="primary-btn">{t('contracts.save_adv')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contract Modal */}
      {isAddContractOpen && (
        <div className="modal-overlay" onClick={() => setIsAddContractOpen(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleAddContract}>
              <div className="modal-header">
                <h3>{editingContractId ? t('contracts.edit_contract') : t('contracts.add_contract')}</h3>
                <button type="button" className="close-btn" onClick={() => setIsAddContractOpen(false)}><XCircle size={20} /></button>
              </div>
              <div className="modal-body form-grid">
                
                <div className="form-group full-width">
                  <label>{t('ads.advertiser')}</label>
                  <select value={contractAdvId} onChange={e => {
                    setContractAdvId(e.target.value);
                    const adv = advertisers.find(a => a.id === e.target.value);
                    if (adv && !contractPhone) setContractPhone(adv.phone);
                  }} required>
                    <option value="">{t('ads.select_adv')}</option>
                    {advertisers.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>{t('contracts.doc_label')}</label>
                  <div className="custom-file-upload">
                    <input type="file" id="contractDoc" onChange={e => setContractDoc(e.target.files?.[0] || null)} />
                    <label htmlFor="contractDoc" className="file-label">
                      <UploadCloud size={24} />
                      <span>{contractDoc ? contractDoc.name : t('ads.choose_file')}</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>{t('contracts.contract_name')}</label>
                  <input type="text" value={contractName} onChange={e => setContractName(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('contracts.contract_phone')}</label>
                  <input type="text" value={contractPhone} onChange={e => setContractPhone(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('contracts.start_date')}</label>
                  <DateInput type="date" value={contractStart} onChange={e => setContractStart(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('contracts.end_date')}</label>
                  <DateInput type="date" value={contractEnd} onChange={e => setContractEnd(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('contracts.total_price')}</label>
                  <input type="number" value={contractPrice} onChange={e => setContractPrice(e.target.value)} required min="0" />
                </div>

                <div className="form-group">
                  <label>{t('ads.paid_amount')}</label>
                  <input type="number" value={contractPaid} onChange={e => setContractPaid(e.target.value)} required min="0" />
                </div>

                <div className="form-group full-width">
                  <label>{t('ads.agreement_date_label')}</label>
                  <DateInput type="date" value={contractAgreementDate} onChange={e => setContractAgreementDate(e.target.value)} />
                  <small className="help-text">{t('contracts.agreement_date_hint')}</small>
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setIsAddContractOpen(false)}>{t('ads.cancel')}</button>
                <button type="submit" className="primary-btn">{editingContractId ? t('contracts.save_contract') : t('contracts.save_contract')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Contract Modal */}
      {payingContract && (
        <div className="modal-overlay" onClick={() => setPayingContract(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <form onSubmit={handlePaySubmit}>
              <div className="modal-header">
                <h3>{t('ads.pay_remainder')} - {payingContract.name}</h3>
                <button type="button" className="close-btn" onClick={() => setPayingContract(null)}><XCircle size={20} /></button>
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
                    max={payingContract.price - payingContract.paid}
                  />
                  <small className="help-text">{t('ads.total_remaining_amount')}: {(payingContract.price - payingContract.paid).toLocaleString('en-US')} {t('common.dzd')}</small>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setPayingContract(null)}>{t('ads.cancel')}</button>
                <button type="submit" className="primary-btn">{t('ads.confirm_pay')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
