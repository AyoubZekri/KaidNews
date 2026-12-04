import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useCan } from '../../../core/functions/useCan';
import { useAuth } from '../../../core/context/AuthContext';
import { addDays, localToday, type Entry, type Slot, type Week } from './program_model';
import { PARAMS_EVENT } from '../../../core/functions/router';

/** ?date=YYYY-MM-DD in the address, or null */
const dateInAddress = () => {
  const d = new URLSearchParams(window.location.search).get('date');
  return d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
};

const errorText = (e: unknown, fallback: string) => {
  const msg = (e as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' && msg ? msg : fallback;
};
const fail = (e: unknown, fallback: string) => showSnackbar('خطأ', errorText(e, fallback), '#ef4444');

/** The add / edit window: a new activity in a cell, or one to edit */
export type EntryDraft = { entry?: Entry; user_id?: number; slot_id?: number; date: string };

/**
 * «الشبكة البرامجية»: the chosen day's week (loaded once per week), what can be done, and every change (shown at once,
 * put back when the server refuses). The page reloads when something was saved elsewhere (the server's change number).
 */
export const useProgram = () => {
  const can = useCan();
  const me = Number(useAuth().user?.id || 0);
  // Its day: today, or the one in the address (?date=, a notification's)
  const [date, setDate] = useState(() => dateInAddress() || localToday());
  useEffect(() => {
    const again = () => { const d = dateInAddress(); if (d) setDate(d); };
    window.addEventListener(PARAMS_EVENT, again);
    return () => window.removeEventListener(PARAMS_EVENT, again);
  }, []);
  const [week, setWeek] = useState<Week | null>(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<EntryDraft | null>(null);
  /** Activities chosen by a long press, to delete together */
  const [selected, setSelected] = useState<number[]>([]);
  const loadedFor = useRef('');

  const load = useCallback(async (day: string) => {
    try {
      const res = await client.get('/program/week', { params: { date: day } });
      setWeek(res.data as Week);
      loadedFor.current = day;
    } catch (e) {
      fail(e, 'تعذر تحميل الشبكة البرامجية');
    } finally {
      setLoading(false);
    }
  }, []);

  // Another week chosen: its data; the same week: nothing to load
  useEffect(() => {
    if (week && date >= week.from && date <= week.to) return;
    setLoading(true);
    load(date);
  }, [date]); // eslint-disable-line react-hooks/exhaustive-deps -- on the date only

  const refresh = useCallback(() => load(loadedFor.current || date), [load, date]);

  // Saved elsewhere (another manager, a task done): the server's change number moved
  useEffect(() => {
    let version: string | null = null;
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const v = String((await client.get('/alerts/version')).data?.version ?? '');
        if (version !== null && v !== version) refresh();
        version = v;
      } catch { /* next tick */ }
    };
    look();
    const timer = window.setInterval(look, 5000);
    window.addEventListener(DATA_CHANGED, look);
    return () => { window.clearInterval(timer); window.removeEventListener(DATA_CHANGED, look); };
  }, [refresh]);

  // Another day: nothing chosen any more
  useEffect(() => { setSelected([]); }, [date]);

  const allowed = (action: string) => can('program', action);
  const toggleSelect = (id: number) => setSelected(list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]));
  const clearSelection = () => setSelected([]);
  const dayEntries = useMemo(() => (week?.entries || []).filter(e => e.date === date), [week, date]);

  const patchEntries = (fn: (list: Entry[]) => Entry[]) => setWeek(w => (w ? { ...w, entries: fn(w.entries) } : w));

  const saveEntry = async (data: Partial<Entry> & { date: string }) => {
    try {
      if (data.id) {
        // The day it was seen on: a change of day moves every week by as many days
        const seen = week?.entries.find(e => e.id === data.id)?.date;
        const res = await client.post('/program/entries/update', { ...data, occurrence: seen ?? data.date });
        patchEntries(list => list.map(e => (e.id === data.id ? res.data.data : e)).filter(e => e.date >= (week?.from || '') && e.date <= (week?.to || '')));
      } else {
        const res = await client.post('/program/entries/create', data);
        const saved = res.data.data as Entry;
        if (week && saved.date >= week.from && saved.date <= week.to) patchEntries(list => [...list, saved]);
      }
      return true;
    } catch (e) {
      fail(e, 'تعذر حفظ النشاط');
      return false;
    }
  };

  /** Dragged to another cell, or stretched: shown at once */
  const moveEntry = async (entry: Entry, change: Partial<Entry>) => {
    const before = entry;
    patchEntries(list => list.map(e => (e.id === entry.id ? { ...e, ...change } : e)));
    try {
      const res = await client.post('/program/entries/update', { id: entry.id, occurrence: entry.date, ...change });
      patchEntries(list => list.map(e => (e.id === entry.id ? res.data.data : e)));
    } catch (e) {
      patchEntries(list => list.map(x => (x.id === entry.id ? before : x)));
      fail(e, 'تعذر نقل النشاط');
    }
  };

  const deleteEntry = async (entry: Entry) => {
    try {
      await client.post('/program/entries/delete', { id: entry.id, date: entry.date, scope: 'all' });
      patchEntries(list => list.filter(e => e.id !== entry.id));
      return true;
    } catch (e) {
      fail(e, 'تعذر حذف النشاط');
      return false;
    }
  };

  /** The chosen activities, deleted together (the ones refused stay, with one message) */
  const deleteSelected = async (scope: 'one' | 'all') => {
    const ids = [...selected];
    const gone: number[] = [];
    let error: unknown = null;
    for (const id of ids) {
      try {
        await client.post('/program/entries/delete', { id, date, scope });
        gone.push(id);
      } catch (e) {
        error = error || e;
      }
    }
    // Gone from this day; for good: from the next days of the week too
    patchEntries(list => list.filter(e => !gone.includes(e.id) || (scope === 'one' ? e.date !== date : e.date < date)));
    setSelected(list => list.filter(id => !gone.includes(id)));
    if (error) fail(error, 'تعذر حذف بعض الأنشطة');
    else showSnackbar('تم الحذف', gone.length === 1 ? 'حُذف النشاط' : `حُذف ${gone.length} أنشطة`, '#10b981');
    return !error;
  };

  const saveSlots = async (slots: Partial<Slot>[]) => {
    try {
      await client.post('/program/slots', { slots });
      await refresh();
      return true;
    } catch (e) {
      fail(e, 'تعذر حفظ الفترات');
      return false;
    }
  };

  return {
    me, date, setDate, week, loading, refresh, allowed,
    dayEntries, draft, setDraft,
    selected, toggleSelect, clearSelection, deleteSelected,
    saveEntry, moveEntry, deleteEntry, saveSlots,
    prevWeek: () => setDate(d => addDays(d, -7)),
    nextWeek: () => setDate(d => addDays(d, 7)),
  };
};

export type ProgramController = ReturnType<typeof useProgram>;
