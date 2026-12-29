import { useCallback, useEffect, useState } from 'react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { useCan } from '../../../core/functions/useCan';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { apiError, meetingApi, type Meeting, type MeetingDraft } from './meetingModel';

/** «الاجتماعات»: the meetings, who the form picks from, the form, the details and what is held */
export const useMeetings = () => {
  const canDo = useCan();
  const can = (action: string) => canDo('meetings', action);

  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [members, setMembers] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Which ones are over: looked at again every half minute
  const [now, setNow] = useState(() => Date.now());
  // The form: null closed, { meeting: null } a new one
  const [form, setForm] = useState<{ meeting: Meeting | null } | null>(null);
  const [viewing, setViewing] = useState<Meeting | null>(null);
  const select = useTaskSelection(can('edit') || can('delete'));

  /** Quiet: a refresh that fails keeps the list shown */
  const load = useCallback(async (quiet = false) => {
    if (!quiet) { setLoading(true); setError(''); }
    try {
      const res = await meetingApi.list();
      setMeetings(res.data);
      setMembers(res.members);
    } catch (e) {
      if (!quiet) setError(apiError(e, 'تعذر تحميل الاجتماعات'));
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  /* eslint-disable-next-line react-hooks/set-state-in-effect -- loading the list from the server */
  useEffect(() => { load(); }, [load]);

  // Saved elsewhere: the server's change number moved, the list reloads
  useEffect(() => {
    let version: string | null = null;
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const v = String((await client.get('/alerts/version')).data?.version ?? '');
        if (version !== null && v !== version) load(true);
        version = v;
      } catch { /* next tick */ }
    };
    look();
    const timer = window.setInterval(look, 5000);
    const tick = window.setInterval(() => setNow(Date.now()), 30000);
    window.addEventListener(DATA_CHANGED, look);
    return () => { window.clearInterval(timer); window.clearInterval(tick); window.removeEventListener(DATA_CHANGED, look); };
  }, [load]);

  /** Throws the server's message so the form can show it */
  const save = async (draft: MeetingDraft) => {
    let saved: Meeting;
    try {
      saved = await meetingApi.save(draft);
    } catch (e) {
      throw new Error(apiError(e), { cause: e });
    }
    setMeetings(list => [saved, ...list.filter(m => m.id !== saved.id)]);
    setForm(null);
  };

  const remove = async (ids: number[]) => {
    try {
      const gone = await meetingApi.remove(ids);
      setMeetings(list => list.filter(m => !gone.includes(m.id)));
    } catch (e) {
      showSnackbar('خطأ', apiError(e), '#ef4444');
    }
  };

  return {
    can, meetings, members, loading, error, reload: () => load(), now, select,
    form, openForm: (meeting: Meeting | null = null) => setForm({ meeting }), closeForm: () => setForm(null),
    viewing, open: (m: Meeting) => setViewing(m), close: () => setViewing(null),
    save, remove,
  };
};

export type MeetingsController = ReturnType<typeof useMeetings>;
