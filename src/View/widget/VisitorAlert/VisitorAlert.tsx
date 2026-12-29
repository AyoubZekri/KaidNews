import React, { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ConciergeBell, Check, Hourglass, X, Loader2 } from 'lucide-react';
import client from '../../../core/api/client';
import { useAuth } from '../../../core/context/AuthContext';
import { playReceptionSound } from '../../../core/functions/alertSound';
import { useReceptionVersion, type Visit, type VisitStatus } from '../../Screen/Reception/receptionModel';
import './VisitorAlert.css';

/**
 * A visitor at the desk for me: a window over every page (computer, phone and the app), with a sound, and the answer
 * in one tap — يدخل / لا يدخل / ينتظر. Several: one after the other.
 */
export const VisitorAlert: React.FC = () => {
  const { user } = useAuth();
  const [pending, setPending] = useState<Visit[]>([]);
  const [sending, setSending] = useState<VisitStatus | null>(null);
  const heard = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    try {
      const list = (await client.get('/reception/mine')).data?.data as Visit[];
      setPending(list);
      // A new visitor, or the desk told me again: the sound
      const keys = list.map(v => `${v.id}:${v.reminded_at || 0}`);
      if (keys.some(k => !heard.current.has(k))) playReceptionSound();
      keys.forEach(k => heard.current.add(k));
    } catch {
      // Not signed in any more, or the server away: the next check tries again
    }
  }, []);
  useReceptionVersion(user?.id ? `user=${user.id}` : null, load);

  const visit = pending[0];

  if (!visit) return null;

  const answer = async (status: VisitStatus) => {
    if (sending) return;
    setSending(status);
    try {
      await client.post('/reception/answer', { id: visit.id, status });
      setPending(list => list.filter(v => v.id !== visit.id));
    } catch {
      load();
    } finally {
      setSending(null);
    }
  };

  return createPortal(
    <div className="va-layer" dir="rtl" role="alertdialog" aria-modal="true" aria-labelledby="va-title">
      <div className="va-card">
        <div className="va-head">
          <div className="va-ring"><ConciergeBell size={18} /></div>
          <p className="va-kicker" id="va-title">
            زائر في الاستقبال{pending.length > 1 && <b>1 من {pending.length}</b>}
          </p>
        </div>
        <div className="va-body">
        <h2 className="va-name">{visit.visitor_name}</h2>
        {visit.reason && <p className="va-reason">{visit.reason}</p>}
        <div className="va-actions">
          <button type="button" className="va-btn enter" disabled={!!sending} onClick={() => answer('enter')}>
            {sending === 'enter' ? <Loader2 size={18} className="va-spin" /> : <Check size={18} />}يدخل
          </button>
          <button type="button" className="va-btn refuse" disabled={!!sending} onClick={() => answer('refuse')}>
            {sending === 'refuse' ? <Loader2 size={18} className="va-spin" /> : <X size={18} />}لا يدخل
          </button>
          <button type="button" className="va-btn wait" disabled={!!sending} onClick={() => answer('wait')}>
            {sending === 'wait' ? <Loader2 size={18} className="va-spin" /> : <Hourglass size={18} />}ينتظر
          </button>
        </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
