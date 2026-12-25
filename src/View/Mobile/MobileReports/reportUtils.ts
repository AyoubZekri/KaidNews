import { Users, CreditCard, Landmark } from 'lucide-react';
import type { ReportCategory, IndividualReportType } from '../../Screen/Reports/report_model';
import { DUES_NATURES, EXPENSE_NATURES } from '../../Screen/Payments/usePaymentForm';
import { naturesFor, TRANSACTION_KINDS } from '../../Screen/Reports/reportMath';

export const CATEGORIES: { id: ReportCategory; label: string; short: string; icon: typeof Users; tone: string }[] = [
  { id: 'individuals', label: 'تقارير الأعضاء', short: 'الأعضاء', icon: Users, tone: 'orange' },
  { id: 'expenses', label: 'تقارير المصاريف', short: 'المصاريف', icon: CreditCard, tone: 'amber' },
  { id: 'funds', label: 'تقارير الصندوق والبنك', short: 'الصناديق', icon: Landmark, tone: 'green' },
];

export const INDIVIDUAL_TABS: { id: IndividualReportType; label: string }[] = [
  { id: 'employee', label: 'كشف عضو' },
];

// Same choices as the desktop filters
export const PERIODS = [
  { value: '', label: 'كل الفترات' },
  { value: 'today', label: 'اليوم' },
  { value: 'yesterday', label: 'أمس' },
  { value: 'this_week', label: 'هذا الأسبوع' },
  { value: 'last_week', label: 'الأسبوع الماضي' },
  { value: 'this_month', label: 'هذا الشهر' },
  { value: 'last_month', label: 'الشهر الماضي' },
  { value: 'this_year', label: 'هذه السنة' },
  { value: 'last_year', label: 'السنة الماضية' },
  { value: 'custom', label: 'مخصص' },
];

/** The kinds offered when a payment is added, no other */
export const INDIVIDUAL_NATURES = DUES_NATURES;

export const EXPENSE_TYPES: string[] = TRANSACTION_KINDS;

/** Same choices as the desktop: the natures of the chosen type, all of them without repeats otherwise */
export const expenseNatures = (type: string) => naturesFor(type, DUES_NATURES, EXPENSE_NATURES);

/** Options of a bottom-sheet filter, with "الكل" first */
export const withAll = (values: string[]) => [{ value: '', label: 'الكل' }, ...values.map(v => ({ value: v, label: v }))];
