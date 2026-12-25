import React from 'react';
import { amountText } from '../../Screen/Payments/finance/financeUtils';
import { useNavigate } from '../../../core/functions/router';
import { Wallet, History, ChevronLeft } from 'lucide-react';
import type { useFinanceController } from '../../Screen/Finance/FinanceController';
import { MobileAppBar } from '../widgets/MobileAppBar';
import './MobileFinance.css';
import { HomeFinance } from '../../Screen/Finance/HomeFinance';
import { useCan } from '../../../core/functions/useCan';

interface MobileFinanceProps {
  controller: ReturnType<typeof useFinanceController>;
}

/** «المالية» on the phone (OEO's): what was spent this year, each fund's income and outgoings, the unpaid debts */
export const MobileFinance: React.FC<MobileFinanceProps> = ({ controller }) => {
  const navigate = useNavigate();
  // Each section of the page has its own permission (المالية)
  const can = useCan();
  const see = (section: string) => can('dashboard', section);
  const { metrics } = controller;

  return (
    <div className="mobile-home" dir="ltr">
      {/* App bar */}
      <MobileAppBar title="المالية" />

      {/* Total expenses */}
      {see('viewExpenses') && <section className="mh-funds" dir="rtl" role="button" tabIndex={0} onClick={() => navigate('/payments')} onKeyDown={e => { if (e.key === 'Enter') navigate('/payments'); }}>
        <img className="mh-funds-watermark" src="/icon-192.png" alt="" aria-hidden="true" />
        <div className="mh-funds-top">
          <span className="mh-funds-icon"><Wallet size={20} /></span>
          <span className="mh-funds-label">إجمالي المصاريف ({new Date().getFullYear()})</span>
        </div>
        <div className="mh-funds-total" dir="ltr">
          <span className="mh-funds-value">{amountText(metrics.totalExpenses)}</span>
          <span className="mh-funds-currency">د.ج</span>
        </div>
      </section>}

      {/* Each fund's income and outgoings, the unpaid debts */}
      <HomeFinance mobile showFlows={see('viewFlows')} showDebts={see('viewDebts')} flows={controller.fundFlows} unfunded={controller.unfundedOutcome} loans={controller.unpaidLoans} credit={controller.unpaidCredit} receivables={controller.receivables} money={controller.formatCurrency} />

      {/* Operations page shortcut */}
      {see('viewOperations') && <button className="mh-card mh-ops-link" onClick={() => controller.setIsOperationsDialogOpen(true)}>
        <ChevronLeft size={20} />
        <span className="mh-ops-text" dir="rtl">
          <strong>آخر العمليات</strong>
          <small>كل الواردات والمصاريف والتحويلات</small>
        </span>
        <span className="mh-icon mh-icon-orange"><History size={18} /></span>
      </button>}
    </div>
  );
};
