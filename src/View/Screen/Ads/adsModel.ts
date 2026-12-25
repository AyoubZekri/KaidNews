import { Tv, Newspaper, type LucideIcon } from 'lucide-react';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { moneyText } from '../Payments/finance/financeUtils';

export type AdType = 'audiovisual' | 'newspaper';

/** «الإشهارات»: an audiovisual one (a contract) or a newspaper one (a picture, what was paid) */
export interface Ad {
  id: number;
  type: AdType;
  /** The client / institution */
  name: string;
  legal_rep: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  /** "Y-m-d" */
  contract_end: string | null;
  price: number;
  paid: number | null;
  image: string | null;
  created_by: string | null;
  created_at: string | null;
  /** Until when it may still be edited or deleted (ms); null: always */
  editable_until?: number | null;
}

/** A fund a payment is received in */
export interface FundLite { id: number; name: string }

export const TYPES: { value: AdType; label: string; icon: LucideIcon }[] = [
  { value: 'audiovisual', label: 'سمعي بصري', icon: Tv },
  { value: 'newspaper', label: 'جريدة', icon: Newspaper },
];
export const TYPE_LABEL: Record<AdType, string> = { audiovisual: 'سمعي بصري', newspaper: 'جريدة' };

/** 150000 → "150.000,00 د.ج" (as the other money pages) */
export const money = (n: number | null | undefined) => moneyText(Number(n || 0));
/** What is still to pay */
export const leftOf = (a: Ad) => Math.max(0, Math.round((a.price - (a.paid ?? 0)) * 100) / 100);
/** "2027-06-30" → "30/06/2027" */
export const dayText = (d: string | null) => (d ? d.split('-').reverse().join('/') : '—');
/** The contract's end passed */
export const ended = (a: Ad) => !!a.contract_end && a.contract_end < new Date().toISOString().slice(0, 10);

export const fail = (e: unknown, fallback: string) => {
  const r = (e as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })?.response?.data;
  const first = r?.errors ? Object.values(r.errors)[0]?.[0] : undefined;
  showSnackbar('خطأ', first || r?.message || fallback, '#ef4444');
};

/** ".../uploads/ads/ad_3_1766.pdf" → "ad_3_1766.pdf" */
export const fileName = (url: string | null | undefined) => (url ? decodeURIComponent(url.split('?')[0].split('/').pop() || 'ملف') : '');
/** A PDF, not a picture */
export const isPdf = (url: string | null | undefined) => !!url && /\.pdf(\?|$)/i.test(url);

/** The ads with a picture or file (only they can be sent) */
export const withFile = (ads: Ad[]) => ads.filter(a => a.type === 'newspaper' && a.image);
