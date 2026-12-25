import { AlertTriangle, Hand, Lightbulb } from 'lucide-react';
import { showSnackbar } from '../../../core/functions/Snacpar';

/** «opinion»: no longer offered, kept for the ones already written */
export type FeedbackKind = 'complaint' | 'suggestion' | 'request' | 'opinion';
export type FeedbackStatus = 'new' | 'in_progress' | 'done' | 'rejected';

/** «الانشغالات»: one, as FeedbackController::present gives it */
export interface FeedbackItem {
  id: number;
  kind: FeedbackKind;
  body: string;
  /** Written by the signed-in user */
  mine: boolean;
  /** Who wrote it (none once that member was removed) */
  author: { id: number; name: string; photo?: string | null } | null;
  attachment: string | null;
  status: FeedbackStatus;
  reply: string | null;
  replied_by: string | null;
  replied_at: string | null;
  created_at: string;
  /** Until when it may still be edited or deleted (ms): ten minutes after it was added; null: always (a leader) */
  editable_until?: number | null;
}

export const KINDS: { value: FeedbackKind; label: string; icon: typeof AlertTriangle }[] = [
  { value: 'complaint', label: 'شكوى', icon: AlertTriangle },
  { value: 'suggestion', label: 'اقتراح', icon: Lightbulb },
  { value: 'request', label: 'طلب', icon: Hand },
];
export const KIND_LABEL: Record<FeedbackKind, string> = { complaint: 'شكوى', suggestion: 'اقتراح', request: 'طلب', opinion: 'رأي' };

export const authorName = (f: FeedbackItem) => (f.author ? f.author.name : '—');

/** The API's message (a validation error's first one), else the fallback: shown in red */
export const fail = (e: unknown, fallback: string) => {
  const data = (e as { response?: { data?: { message?: unknown; errors?: Record<string, string[]> } } })?.response?.data;
  const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined;
  showSnackbar('خطأ', first || (typeof data?.message === 'string' ? data.message : '') || fallback, '#ef4444');
};
