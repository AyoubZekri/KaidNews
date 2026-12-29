import React from 'react';
import { MessageCircle } from 'lucide-react';
import { dateText, dayText, KIND_META, kindOf, shownStatus, type Task } from '../taskUtils';

/** A task's conversation, right on its card / row: opens it; its new messages counted on it (pulsing) */
export const TaskChatButton: React.FC<{ task: Task; onChat: (t: Task) => void }> = ({ task: t, onChat }) => (
  <button
    type="button"
    className={`tsk-chat-btn ${t.unread > 0 ? 'has-new' : ''}`}
    onClick={e => { e.stopPropagation(); onChat(t); }}
    onPointerDown={e => e.stopPropagation()}
    aria-label={t.unread > 0 ? `المحادثة: ${t.unread} رسائل جديدة` : 'المحادثة'}
    title={t.unread > 0 ? `${t.unread} رسائل جديدة` : 'المحادثة'}
  >
    <MessageCircle size={18} />
    {t.unread > 0 && <b>{t.unread > 9 ? '9+' : t.unread}</b>}
  </button>
);

/** A tasks' bar: the messages not read yet in its tasks, in a badge that glows (none: nothing) */
export const UnreadTotal: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const count = tasks.reduce((sum, t) => sum + (t.unread || 0), 0);
  if (!count) return null;
  return <span className="tsk-sec-unread" role="status" aria-label={`${count} رسائل غير مقروءة`}><MessageCircle size={14} />{count > 99 ? '99+' : count}</span>;
};

/** The day the task was added, beside who does it (its hour on hover) */
export const AddedDate: React.FC<{ task: Task }> = ({ task: t }) => (t.created_at
  ? <time className="tsk-added" dir="ltr" title={`أضيفت ${dateText(t.created_at)}`}>{dayText(t.created_at)}</time>
  : null);

/** The status (late first) as a badge; a new one (on time) shows none */
export const StatusBadge: React.FC<{ task: Task }> = ({ task }) => {
  const s = shownStatus(task);
  return s ? <span className={`tk-badge tone-${s.tone}`}><s.icon size={13} />{s.label}</span> : <span className="tk-muted">—</span>;
};

/** Urgent, appointment or normal (on grey) */
export const KindBadge: React.FC<{ task: Task }> = ({ task: t }) => {
  const kind = kindOf(t);
  const meta = KIND_META[kind];
  return <span className={`tk-badge ${kind === 'normal' ? 'tsk-plain' : `soft tone-${meta.tone}`}`}><meta.icon size={12} />{meta.label}</span>;
};
