/* eslint-disable @typescript-eslint/no-explicit-any -- API errors come untyped */
import axios from 'axios';

/** OEO's helpers the finance pages use (its contracts', sessions', members' and trips' utils), in one place */

/** The number part of an amount, as the desktop writes it: 1.250.000,00 */
export const amountText = (amount: number) =>
  (amount || 0)
    .toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace(/,/g, 'X').replace(/\./g, ',').replace(/X/g, '.');

/** 1.250.000,00 د.ج */
export const moneyText = (amount: number) => `${amountText(amount)} د.ج`;

const at = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

/** «الخميس 18 ديسمبر 2026» */
export const longDate = (day: string) => {
  const date = at(day);
  return isNaN(date.getTime())
    ? day
    : new Intl.DateTimeFormat('ar-DZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
};

/** A day as YYYY-MM-DD (today, or `offset` days from it), local time */
export const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

/** Arabic counting: one, two, 3–10 (its plural), more */
export const arCount = (n: number, one: string, two: string, few: string, many: string) =>
  n === 1 ? one : n === 2 ? two : `${n} ${n >= 3 && n <= 10 ? few : many}`;

/** A member's post: KaidNews writes it in words already (OEO kept codes), so each is its own label */
export const TYPE_LABELS: Record<string, string> = new Proxy({}, { get: (_t, key) => (typeof key === 'string' ? key : '') });
export const postLabel = (type: string | null | undefined): string => type || '';

/** The API's message (a validation error's first one), else the fallback */
export const apiError = (e: unknown, fallback = 'تعذر تنفيذ العملية، حاول مرة أخرى') => {
  if (axios.isAxiosError(e)) {
    const data: any = e.response?.data;
    const first = data?.errors ? Object.values(data.errors).flat()[0] : null;
    if (typeof first === 'string') return first;
    if (typeof data?.message === 'string' && data.message) return data.message;
    if (!e.response) return 'تعذر الاتصال بالخادم';
  }
  return fallback;
};
/* eslint-enable @typescript-eslint/no-explicit-any */
