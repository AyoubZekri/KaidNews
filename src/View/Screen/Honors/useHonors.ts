import { useCallback, useEffect, useState } from 'react';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import client from '../../../core/api/client';
import { useCan } from '../../../core/functions/useCan';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { apiError, honorApi, sortHonors, type Honor, type HonorMember } from './honorUtils';

/* eslint-disable @typescript-eslint/no-explicit-any -- form bodies are plain JSON */

/** The loyalty and encouragement register: its lines, what the form picks from, the form and the delete prompt */
export const useHonors = () => {
  const canDo = useCan();
  const can = (action: string) => canDo('honors', action);

  const [honors, setHonors] = useState<Honor[]>([]);
  const [members, setMembers] = useState<HonorMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // The form: null closed, { honor: null } a new line
  const [form, setForm] = useState<{ honor: Honor | null } | null>(null);
  const [viewing, setViewing] = useState<Honor | null>(null);
  // A line held: selected, then the bar edits it or deletes them all
  const select = useTaskSelection(can('edit') || can('delete'));

  // The members to pick from: only for who adds or edits
  const writes = can('add') || can('edit');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, people] = await Promise.all([honorApi.list(), writes ? honorApi.members() : Promise.resolve([])]);
      setHonors(list);
      setMembers(people);
    } catch (e) {
      setError(apiError(e, 'تعذر تحميل السجلّ'));
    } finally {
      setLoading(false);
    }
  }, [writes]);

  /* eslint-disable-next-line react-hooks/set-state-in-effect -- loading the list from the server */
  useEffect(() => { load(); }, [load]);

  // Saved elsewhere: the server's change number moved, the list reloads (a failure keeps the one shown)
  useEffect(() => {
    let version: string | null = null;
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const v = String((await client.get('/alerts/version')).data?.version ?? '');
        if (version !== null && v !== version) setHonors(await honorApi.list());
        version = v;
      } catch { /* next tick */ }
    };
    look();
    const timer = window.setInterval(look, 5000);
    window.addEventListener(DATA_CHANGED, look);
    return () => { window.clearInterval(timer); window.removeEventListener(DATA_CHANGED, look); };
  }, []);

  /** Throws the server's message so the form can show it */
  const save = async (data: Record<string, any>) => {
    let saved: Honor;
    try {
      saved = await honorApi.save(data);
    } catch (e) {
      throw new Error(apiError(e), { cause: e });
    }
    setHonors(list => sortHonors([saved, ...list.filter(h => h.id !== saved.id)]));
    setForm(null);
  };

  const remove = async (ids: number[]) => {
    try {
      const gone = await honorApi.remove(ids);
      setHonors(list => list.filter(h => !gone.includes(h.id)));
    } catch (e) {
      showSnackbar('خطأ', apiError(e), '#ef4444');
    }
  };

  return {
    can, honors, members, loading, error, reload: load, select,
    form, openForm: (honor: Honor | null = null) => setForm({ honor }), closeForm: () => setForm(null),
    viewing, openHonor: (h: Honor) => setViewing(h), closeHonor: () => setViewing(null),
    save, remove,
  };
};

export type HonorsController = ReturnType<typeof useHonors>;
/* eslint-enable @typescript-eslint/no-explicit-any */
