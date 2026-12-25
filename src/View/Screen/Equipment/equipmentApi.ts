import { showSnackbar } from '../../../core/functions/Snacpar';

/** The API's message (a validation error's first one), else the fallback: shown in red */
export const failEquipment = (e: unknown, fallback: string) => {
  const data = (e as { response?: { data?: { message?: unknown; errors?: Record<string, string[]> } } })?.response?.data;
  const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined;
  const msg = first || (typeof data?.message === 'string' ? data.message : '');
  showSnackbar('خطأ', msg || fallback, '#ef4444');
};
