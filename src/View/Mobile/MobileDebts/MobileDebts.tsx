import React, { useState } from 'react';
import { Plus, Search, X, Filter, ChevronDown, RefreshCw, Layers } from 'lucide-react';
import { MobileAppBar } from '../widgets/MobileAppBar';
import { MobileSelect } from '../widgets/MobileSelect';
import { PageLoader } from '../../shared/PageLoader';
import type { DebtsController } from '../../Screen/Debts/useDebtsController';
import { DebtOverlays } from '../../Screen/Debts/parts/DebtOverlays';
import { DebtCard } from '../../Screen/Debts/parts/DebtCard';
import { DEBT_SECTIONS, filterDebts, sortDebts, STATUS_FILTERS, type DebtSection } from '../../Screen/Debts/debtUtils';
import { AdReceivables } from '../../Screen/Ads/AdReceivables';
import '../../shared/kit.css';
import '../../Screen/Travels/Travels.css';
import '../../Screen/Debts/Debts.css';
import { StateIcon } from '../../widget/StateIcon';

// Phone version of the debts page: the funds' loans (search, status filter, the cards) or «مستحقات غير مستلمة»
export const MobileDebts: React.FC<{ c: DebtsController; section: DebtSection; onSection: (s: DebtSection) => void }> = ({ c, section, onSection }) => {
  // The status the address asks for (?status=unpaid, from the home page's unpaid debts card)
  const [status, setStatus] = useState(() => new URLSearchParams(window.location.search).get('status') || '');
  const [query, setQuery] = useState('');

  const visible = sortDebts(filterDebts(c.debts, '', status, query));

  return (
    <div className="tk-mpage tk-scope">
      <MobileAppBar title="الديون" />

      {/* The search and the filters stay under the app bar while the debts scroll */}
      <div className="tk-toolbar tsk-sticky-m">
        <label className="tk-search">
          <Search size={17} />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={section === 'receivables' ? 'ابحث بالعميل أو الهاتف' : 'ابحث بالدائن أو السبب'} />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="مسح البحث"><X size={15} /></button>}
        </label>
        <div className="tk-mfilters" style={section === 'receivables' ? { gridTemplateColumns: '1fr' } : undefined}>
        <MobileSelect
          label="القسم"
          icon={Layers}
          value={section}
          options={DEBT_SECTIONS.map(s => ({ value: s.value, label: s.label }))}
          onChange={v => onSection(v as DebtSection)}
          renderTrigger={open => (
            <button type="button" className={`tk-filter-btn ${section === 'receivables' ? 'active' : ''}`} onClick={open}>
              <Layers size={15} />
              <span><small>القسم</small><strong>{DEBT_SECTIONS.find(s => s.value === section)?.label}</strong></span>
              <ChevronDown size={15} />
            </button>
          )}
        />
        {section === 'loans' && (
        <MobileSelect
          label="الحالة"
          icon={Filter}
          value={status || 'all'}
          options={STATUS_FILTERS.map(f => ({ value: f.value || 'all', label: f.label }))}
          onChange={v => setStatus(v === 'all' ? '' : v)}
          renderTrigger={open => (
            <button type="button" className={`tk-filter-btn ${status ? 'active' : ''}`} onClick={open}>
              <Filter size={15} />
              <span><small>الحالة</small><strong>{STATUS_FILTERS.find(f => f.value === status)?.label}</strong></span>
              <ChevronDown size={15} />
            </button>
          )}
        />
        )}
        </div>
      </div>

      {section === 'receivables' ? <AdReceivables mobile query={query} /> : c.loading && !c.debts.length ? <PageLoader mobile text="جاري تحميل الديون..." />
        : c.error ? (
          <div className="tk-state">
            <StateIcon failed />
            <button type="button" className="tk-btn ghost sm" onClick={() => c.reload()}><RefreshCw size={15} />إعادة المحاولة</button>
          </div>
        ) : visible.length === 0 ? (
          <StateIcon />
        ) : (
          <div className="tk-list">{visible.map(d => <DebtCard key={d.id} debt={d} onOpen={c.openDebt} actions={c.actionsFor(d)} compact />)}</div>
        )}

      {section === 'loans' && c.can('add') && (
        <button type="button" className="tk-fab" onClick={() => c.openForm()} aria-label="استلاف جديد">
          <Plus size={22} strokeWidth={2.5} />
        </button>
      )}

      <DebtOverlays c={c} mobile />
    </div>
  );
};
