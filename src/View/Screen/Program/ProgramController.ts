import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useCan } from '../../../core/functions/useCan';
import { useAuth } from '../../../core/context/AuthContext';
import { addDays, localToday, monthWeekOf, MODEL_WEEK, type Entry, type Member, type Parked, type Slot, type Week } from './program_model';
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

/** The members in this order (the ones not in it stay last) */
const inOrder = (members: Member[], ids: number[] | null) => {
  if (!ids) return members;
  const place = (m: Member) => { const i = ids.indexOf(m.id); return i === -1 ? ids.length : i; };
  return [...members].sort((a, b) => place(a) - place(b));
};

/** The add / edit window: a new activity in a cell, or one to edit */
export type EntryDraft = { entry?: Entry; user_id?: number; slot_id?: number; span?: number; date: string };

/**
 * «الشبكة البرامجية»: the chosen day's week (loaded once per week), what can be done, and every change (shown at once,
 * put back when the server refuses). The page reloads when something was saved elsewhere (the server's change number).
 */
export const useProgram = (templateId?: number) => {
  const can = useCan();
  const me = Number(useAuth().user?.id || 0);
  // Its day: today, or the one in the address (?date=, a notification's); a template: its model week's Saturday
  const [date, setDate] = useState(() => (templateId ? MODEL_WEEK : dateInAddress() || localToday()));
  useEffect(() => {
    if (templateId) return;
    const again = () => { const d = dateInAddress(); if (d) setDate(d); };
    window.addEventListener(PARAMS_EVENT, again);
    return () => window.removeEventListener(PARAMS_EVENT, again);
  }, [templateId]);
  const [week, setWeek] = useState<Week | null>(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<EntryDraft | null>(null);
  /** Activities chosen by a long press, to delete together */
  const [selected, setSelected] = useState<number[]>([]);
  const loadedFor = useRef('');
  /** A member chosen by a long press, to move up or down */
  const [pickedMember, setPickedMember] = useState<number | null>(null);
  // The members' new order while it is being saved: a reload meanwhile keeps it
  const order = useRef<number[] | null>(null);
  const savingOrder = useRef(false);

  const load = useCallback(async (day: string) => {
    try {
      // A template: its model week (Saturday to Friday)
      if (templateId) {
        const res = await client.get('/program/week', { params: { date: MODEL_WEEK, template_id: templateId } });
        setWeek(res.data as Week);
        loadedFor.current = day;
        return;
      }
      // The month's week shown: the server's week of its first day, and of its last when that is another one
      const range = monthWeekOf(day);
      const first = (await client.get('/program/week', { params: { date: range.from } })).data as Week;
      let entries = first.entries;
      let seasons = first.seasons || [];
      if (range.to > first.to) {
        const second = (await client.get('/program/week', { params: { date: range.to } })).data as Week;
        entries = [...entries, ...second.entries];
        seasons = [...seasons, ...(second.seasons || []).filter(s => !seasons.some(x => x.id === s.id))];
      }
      setWeek({ ...first, members: inOrder(first.members, order.current), ...range, seasons, entries: entries.filter(e => e.date >= range.from && e.date <= range.to) });
      loadedFor.current = day;
    } catch (e) {
      fail(e, 'تعذر تحميل الشبكة البرامجية');
    } finally {
      setLoading(false);
    }
  }, [templateId]);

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
  useEffect(() => { setSelected([]); setPickedMember(null); }, [date]);

  // A template: everything in it with the templates' right
  const allowed = (action: string) => can('program', templateId ? 'templates' : action);
  // The chosen day's season (a template applied then): its own slots are the grid's columns that day
  const season = useMemo(() => (week?.seasons || []).find(s => date >= s.from && date <= s.to) || null, [week, date]);
  const view = useMemo(() => (week && season ? { ...week, slots: season.slots } : week), [week, season]);
  const toggleSelect = (id: number) => { setPickedMember(null); setSelected(list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id])); };
  const clearSelection = () => setSelected([]);
  /** The members' order: with the right to edit, on the team's grid (a template shows the same one) */
  const canOrder = !templateId && Boolean(week?.all) && can('program', 'edit');
  /** A member's information edited from here: with the members' right */
  const canEditMember = !templateId && Boolean(week?.all) && (can('members', 'edit') || can('usersAndRoles', 'editUsers'));
  const canPick = canOrder || canEditMember;
  const pickMember = (id: number | null) => { setSelected([]); setPickedMember(id); };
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
        const res = await client.post('/program/entries/create', { ...data, template_id: templateId });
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

  /** Copied (Ctrl held while dragging): a new weekly activity there, the first one left where it was */
  const copyEntry = async (entry: Entry, to: { date?: string; user_id?: number; slot_id?: number; span?: number }) => {
    const { date, user_id, slot_id, span, type, title, alert_offset, nature } = { ...entry, ...to };
    const ok = await saveEntry({ date, user_id, slot_id, span, type, title, alert_offset, nature });
    if (ok) showSnackbar('تم النسخ', 'نُسخ النشاط', '#10b981');
    return ok;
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

  const patchParked = (fn: (list: Parked[]) => Parked[]) => setWeek(w => (w ? { ...w, parked: fn(w.parked || []) } : w));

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

  /**
   * An activity dropped in the frame at the bottom: cancelled for this week (from the day shown to «until», the
   * week's last day) or for good, and kept there, to be dragged back into the grid.
   */
  const cancelEntry = async (entry: Entry, scope: 'week' | 'all', until: string) => {
    const before = week?.entries || [];
    patchEntries(list => list.filter(e => e.id !== entry.id || e.date < entry.date || (scope === 'week' && e.date > until)));
    try {
      const res = await client.post('/program/entries/delete', { id: entry.id, date: entry.date, scope, until, park: true });
      // The same activity cancelled again: its one item, updated and on top (never listed twice)
      const parked = res.data?.parked as Parked | undefined;
      if (parked) patchParked(list => [parked, ...list.filter(x => x.id !== parked.id)]);
      showSnackbar('تم الإلغاء', scope === 'week' ? 'أُلغي النشاط هذا الأسبوع' : 'أُلغي النشاط', '#10b981');
      return true;
    } catch (e) {
      patchEntries(() => before);
      fail(e, 'تعذر إلغاء النشاط');
      return false;
    }
  };

  /** A cancelled activity back into the grid: the day shown, the member and time it was dropped on */
  const restoreParked = async (p: Parked, to: { user_id: number; slot_id: number; span?: number }) => {
    try {
      const res = await client.post('/program/parked/restore', { id: p.id, date, ...to });
      const saved = res.data.data as Entry;
      if (week && saved.date >= week.from && saved.date <= week.to) patchEntries(list => [...list, saved]);
      else await refresh();
      return true;
    } catch (e) {
      fail(e, 'تعذر إرجاع النشاط');
      return false;
    }
  };

  /** A cancelled activity thrown away from the tray */
  const discardParked = async (p: Parked) => {
    patchParked(list => list.filter(x => x.id !== p.id));
    try {
      await client.post('/program/parked/delete', { id: p.id });
    } catch (e) {
      patchParked(list => [p, ...list]);
      fail(e, 'تعذر حذف النشاط');
    }
  };

  /** A member put before or after another one: shown at once, the same order for everyone */
  const moveMember = async (id: number, target: number, after: boolean) => {
    const ids = (week?.members || []).map(m => m.id).filter(x => x !== id);
    const at = ids.indexOf(target);
    if (id === target || at === -1) return;
    ids.splice(at + (after ? 1 : 0), 0, id);
    order.current = ids;
    setWeek(w => (w ? { ...w, members: inOrder(w.members, ids) } : w));
    // One save at a time: the last order asked is the last one saved
    if (savingOrder.current) return;
    savingOrder.current = true;
    try {
      let sent: number[] | null = null;
      while (order.current && order.current !== sent) {
        sent = order.current;
        await client.post('/program/members/order', { ids: sent });
      }
      order.current = null;
    } catch (e) {
      order.current = null;
      fail(e, 'تعذر ترتيب الأعضاء');
      await refresh();
    } finally {
      savingOrder.current = false;
    }
  };

  const saveSlots = async (slots: Partial<Slot>[]) => {
    try {
      await client.post('/program/slots', { slots, template_id: templateId });
      await refresh();
      return true;
    } catch (e) {
      fail(e, 'تعذر حفظ الفترات');
      return false;
    }
  };

  return {
    me, date, setDate, week: view, loading, refresh, allowed, templateId, season,
    dayEntries, draft, setDraft,
    canOrder, canEditMember, canPick, pickedMember, pickMember, moveMember,
    selected, toggleSelect, clearSelection, deleteSelected,
    saveEntry, moveEntry, copyEntry, deleteEntry, saveSlots, cancelEntry, restoreParked, discardParked,
    prevWeek: () => setDate(d => addDays(d, -7)),
    nextWeek: () => setDate(d => addDays(d, 7)),
  };
};

export type ProgramController = ReturnType<typeof useProgram>;
