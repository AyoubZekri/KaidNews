import { receiverName } from '../../Screen/Equipment/receiver';

/* eslint-disable @typescript-eslint/no-explicit-any -- operations and movements come untyped from the API */

export interface EquipmentPermissions {
  add: boolean;
  edit: boolean;
  delete: boolean;
  viewMovements: boolean;
}

export interface OperationPermissions {
  create: boolean;
  edit: boolean;
  delete: boolean;
  print: boolean;
  giveBack: boolean;
}

// Same choices as the desktop dialogs
export const HANDOVER_CONDITIONS = ['جيد', 'متوسط', 'جديد'];
export const RETURN_CONDITIONS = ['ممتاز', 'جيد', 'مقبول', 'سيء', 'تالف'];

export const memberNameOf = (op: any) => receiverName(op);

export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(w => w.charAt(0)).join('') || '؟';

export const movementsOf = (op: any): any[] => op?.movements || [];
export const returnedCount = (op: any) => movementsOf(op).filter(m => m.return_date).length;

/** dd/mm/yyyy like the desktop tables */
export const shortDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString('en-GB') : 'غير متوفر');

export const availableOf = (eq: any) => Number(eq?.available_quantity ?? eq?.availableQuantity ?? 0);
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Arabic counting: one, two, 3–10 (its plural), more */
export const arCount = (n: number, one: string, two: string, few: string, many: string) =>
  n === 1 ? one : n === 2 ? two : `${n} ${n >= 3 && n <= 10 ? few : many}`;

/** A day as YYYY-MM-DD (today, or `offset` days from it), local time */
export const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
