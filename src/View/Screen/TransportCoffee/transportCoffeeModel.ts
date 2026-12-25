import { showSnackbar } from '../../../core/functions/Snacpar';

export type Kind = 'transport' | 'coffee';

export interface Member { id: number; first_name: string; last_name: string; position?: string | null }
export interface CoffeeType { id: number; name: string; price: number }
export interface FundLite { id: number; name: string }
export interface Op {
  id: number;
  kind: Kind;
  amount: number;
  /** What was paid of the amount; the rest is owed (coffee: a debt on the member) */
  paid?: number | null;
  coffee_type_id?: number | null;
  coffee_name?: string | null;
  quantity?: number | null;
  /** Coffee: its kinds, each with its price and how many */
  items?: { coffee_type_id: number; name: string; unit_price: number; quantity: number }[] | null;
  op_date: string;
  member?: Member | null;
  fund_id?: number | null;
  fund?: FundLite | null;
  /** Until when it may still be edited or deleted (ms): ten minutes after it was added; null: always (a leader) */
  editable_until?: number | null;
}

/** What is still owed on an operation (0 once paid in full) */
export const owed = (o: Op) => Math.max(0, Math.round(((Number(o.amount) || 0) - (o.paid == null ? Number(o.amount) || 0 : Number(o.paid))) * 100) / 100);

export const KIND_LABEL: Record<Kind, string> = { transport: 'تنقل', coffee: 'قهوة' };

/** The fund chosen last time, kept for the next operation */
export const FUND_KEY = 'tc-fund';

export const fullName = (m?: Member | null) => (m ? `${m.first_name} ${m.last_name}`.trim() : '—');

/** The API's message (a validation error's first one), else the fallback: shown in red */
export const fail = (e: unknown, fallback: string) => {
  const data = (e as { response?: { data?: { message?: unknown; errors?: Record<string, string[]> } } })?.response?.data;
  const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined;
  showSnackbar('خطأ', first || (typeof data?.message === 'string' ? data.message : '') || fallback, '#ef4444');
};
