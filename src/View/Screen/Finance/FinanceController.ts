import { useState, useEffect } from 'react';
import { Crud } from '../../../core/class/Crud';
import { MembersData } from '../Payments/finance/members_data';
import { MemberModel } from '../Payments/finance/member_model';
import { PaymentsData } from '../Payments/payments_data';
import type { PaymentRecord } from '../Payments/payment_model';
import { FundsData } from '../Funds/funds_data';
import type { Fund, FundTransaction } from '../Funds/fund_model';
import { buildOperations } from './operation_model';
import type { Operation } from './operation_model';
import { homeExpenses } from '../Reports/reportMath';
import client from '../../../core/api/client';
import type { Debt } from '../Debts/debtUtils';
import { txAmount, txFund } from '../../Mobile/MobileFunds/fundUtils';

/**
 * «المالية» (OEO's finance page, its Home): what was spent, each fund's income and outgoings, the unpaid debts and the
 * latest operations. KaidNews has no matches nor contracts: no next match, no contract dues.
 */

export interface FinancialMetrics {
  /** Spent since the start of the year (advance returns subtracted) */
  totalExpenses: number;
  paidToMembers: number;
  otherExpenses: number;
}

/** A fund: its balance, the money that came in and the money that went out (transfers included) */
export interface FundFlow {
  fund: Fund;
  income: number;
  outcome: number;
  /** The deposits the income is made of, newest first */
  incomeItems: FundTransaction[];
}

/** The debts not paid in full: loans put into the funds, and purchases on credit (in kind) */
const unpaidOf = (res: { data?: { data?: Debt[] } } | null): Debt[] =>
  (res?.data?.data || [])
    .filter(d => (Number(d.remaining) || 0) > 0.005)
    .sort((a, b) => Number(b.overdue) - Number(a.overdue) || (a.due_date || '9999').localeCompare(b.due_date || '9999'));

/** 1 January of this year, as "YYYY-MM-DD" (OEO counted from the football season's start) */
const yearStart = () => `${new Date().getFullYear()}-01-01`;

const listOf = <T,>(res: unknown): T[] => {
  if (Array.isArray(res)) return res as T[];
  const data = (res as { data?: unknown } | null)?.data;
  return Array.isArray(data) ? (data as T[]) : [];
};

export const useFinanceController = () => {
  const [metrics, setMetrics] = useState<FinancialMetrics>({ totalExpenses: 0, paidToMembers: 0, otherExpenses: 0 });
  const [fundFlows, setFundFlows] = useState<FundFlow[]>([]);
  const [unfundedOutcome, setUnfundedOutcome] = useState(0);
  const [unpaidLoans, setUnpaidLoans] = useState<Debt[]>([]);
  const [unpaidCredit, setUnpaidCredit] = useState<Debt[]>([]);
  // «مستحقات غير مستلمة»: what the advertisers still owe (their ads' price less what was paid)
  const [receivables, setReceivables] = useState(0);
  const [recentOperations, setRecentOperations] = useState<Operation[]>([]);
  const [allOperations, setAllOperations] = useState<Operation[]>([]);
  const [isOperationsDialogOpen, setIsOperationsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const crud = new Crud();
    const fetchData = async () => {
      const membersData = new MembersData(crud);
      const paymentsData = new PaymentsData(crud);
      const fundsData = new FundsData(crud);
      const [membersRes, paymentsRes, fundsRes, fundTransactionsRes, loansRes, creditRes, adsRes] = await Promise.all([
        membersData.getMembers(),
        paymentsData.getPayments(),
        fundsData.getFunds(),
        fundsData.getTransactions(),
        client.get('/debts').catch(() => null),
        client.get('/payments/credit').catch(() => null),
        client.get('/ads/receivables').catch(() => null),
      ]);

      const members = listOf<Record<string, unknown>>(membersRes).map(MemberModel.fromJson);
      const payments = listOf<PaymentRecord>(paymentsRes);
      const funds = listOf<Fund>(fundsRes);
      const fundTransactions = listOf<FundTransaction>(fundTransactionsRes);

      // Spent since the start of the year (advance returns subtracted): to the members, and the rest
      const memberType = new Map(members.map(m => [String(m.id), m.type]));
      const spent = homeExpenses(payments, id => memberType.get(id), yearStart());
      setMetrics({ totalExpenses: spent.total, paidToMembers: spent.players + spent.staff, otherExpenses: spent.other });

      // Outgoings: the payments and expenses, by the fund they were paid from
      // (an advance paid back brings money in; a purchase on credit counts by its own payments, each from its fund)
      const spentFrom = new Map<string, number>();
      const addSpent = (fundId: unknown, amount: number) => {
        const key = fundId ? String(fundId) : '';
        spentFrom.set(key, (spentFrom.get(key) || 0) + amount);
      };
      payments
        .filter(p => !p.isCredit && p.amountNature !== 'إرجاع سلفة')
        .forEach(p => addSpent(p.fund_id ?? p.fundId, Number(p.amount) || 0));
      ((creditRes?.data?.data || []) as Debt[]).forEach(d => (d.repayments || []).forEach(r => addSpent(r.fund_id, Number(r.amount) || 0)));
      const round = (v: number) => Math.round(v * 100) / 100;

      // Each fund: its income is what was recorded as a deposit (إيداع) in it, its outgoings the payments above
      setFundFlows(funds.map(fund => {
        const id = String(fund.id);
        const incomeItems = fundTransactions
          .filter(t => txFund(t) === id && t.type === 'إيداع')
          .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || Number(b.id) - Number(a.id));
        const income = incomeItems.reduce((sum, t) => sum + txAmount(t), 0);
        return { fund, income: round(income), outcome: round(spentFrom.get(id) || 0), incomeItems };
      }));
      // Paid without a fund (exceptional expenses)
      setUnfundedOutcome(round(spentFrom.get('') || 0));
      setUnpaidLoans(unpaidOf(loansRes));
      setUnpaidCredit(unpaidOf(creditRes));
      const ads = (adsRes?.data?.data || []) as { price: number; paid: number | null }[];
      setReceivables(Math.round(ads.reduce((s, a) => s + Math.max(0, (Number(a.price) || 0) - (Number(a.paid) || 0)), 0) * 100) / 100);

      const ops = buildOperations(payments, members, funds, fundTransactions);
      setRecentOperations(ops.slice(0, 3));
      setAllOperations(ops);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    const numStr = (amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const swapped = numStr.replace(/,/g, 'X').replace(/\./g, ',').replace(/X/g, '.');
    return `${swapped} د.ج`;
  };

  return {
    metrics,
    fundFlows,
    unfundedOutcome,
    unpaidLoans,
    unpaidCredit,
    receivables,
    recentOperations,
    allOperations,
    isOperationsDialogOpen,
    setIsOperationsDialogOpen,
    isLoading,
    formatCurrency,
  };
};
