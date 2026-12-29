import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useCan } from '../../../core/functions/useCan';
import { PARAMS_EVENT } from '../../../core/functions/router';
import { localToday, monthWeekOf, placeOf } from '../Program/program_model';
import { inOrder, useMembersOrder } from '../Program/useMembersOrder';
import { isImage, type Coverage, type CoverageDraft, type CoverageStatus, type CoveragesRange } from './coverage_model';
import { useIsMobile } from '../../../core/functions/useIsMobile';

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

/** What is sent: a new one (its cell, name, poster), or a change (its name / poster, or its cell when moved) */
export type CoverageInput = {
  id?: number;
  title?: string;
  date?: string;
  user_id?: number;
  slot_id?: number;
  span?: number;
  poster?: File | null;
  remove_poster?: boolean;
};

/**
 * «تقويم التغطيات», as «الشبكة البرامجية»: the chosen day's month week (loaded once per week), its slots, members and
 * coverages; the cell tapped (a new one, or one edited) and the one opened. Reloads when something was saved elsewhere.
 */
export const useCoverages = () => {
  const can = useCan();
  const [date, setDate] = useState(() => dateInAddress() || localToday());
  useEffect(() => {
    const again = () => { const d = dateInAddress(); if (d) setDate(d); };
    window.addEventListener(PARAMS_EVENT, again);
    return () => window.removeEventListener(PARAMS_EVENT, again);
  }, []);
  const [range, setRange] = useState<CoveragesRange | null>(null);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<CoverageDraft | null>(null);
  const loadedFor = useRef('');
  // The members' new order while it is being saved: a reload meanwhile keeps it
  const order = useRef<number[] | null>(null);

  const load = useCallback(async (day: string, quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const { from, to } = monthWeekOf(day);
      const res = await client.get('/coverages', { params: { from, to } });
      const got = res.data as CoveragesRange;
      setRange({ ...got, members: inOrder(got.members, order.current), data: got.data.map(c => ({ ...c, span: c.span || 1 })) });
      loadedFor.current = day;
    } catch (e) {
      if (!quiet) fail(e, 'تعذر تحميل التغطيات');
    } finally {
      setLoading(false);
    }
  }, []);

  // Another week chosen: its coverages; the same week: nothing to load
  useEffect(() => {
    if (range && date >= range.from && date <= range.to) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the chosen week's first load
    load(date);
  }, [date]); // eslint-disable-line react-hooks/exhaustive-deps -- on the date only

  const refresh = useCallback(() => load(loadedFor.current || date, true), [load, date]);

  const { pickedMember, setPickedMember, moveMember } = useMembersOrder({
    members: range?.members || [], orderRef: order, refresh,
    show: ids => setRange(r => (r ? { ...r, members: inOrder(r.members, ids) } : r)),
    onError: e => fail(e, 'تعذر ترتيب الأعضاء'),
  });

  // Saved elsewhere (another manager): the server's change number moved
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

  const list = useMemo(() => range?.data || [], [range]);
  const dayList = useMemo(() => list.filter(c => c.date === date), [list, date]);
  const countOn = (d: string) => list.filter(c => c.date === d).length;
  const allowed = (action: string) => can('coverages', action);
  /** The members, as «الشبكة البرامجية»: moved with the right to edit; their information with the members' right */
  const canOrder = Boolean(range) && allowed('view') && allowed('edit');
  const canEditMember = Boolean(range) && allowed('view') && (can('members', 'edit') || can('usersAndRoles', 'editUsers'));
  /** A coverage tapped: its picture or file, opened (nothing to open: nothing). Editing is from its long press. */
  const [viewing, setViewing] = useState<Coverage | null>(null);
  const mobile = useIsMobile();
  /**
   * A tap: its picture in a window. A file on the phone: opened by the phone itself (its browser or its PDF reader:
   * the app's own view cannot show a file); on the computer, in a window too.
   */
  const openCoverage = (cv: Coverage) => {
    if (!cv.poster) return;
    if (mobile && !isImage(cv.poster)) window.open(cv.poster, '_blank');
    else setViewing(cv);
  };
  /** Its form: its picture / file and its name */
  const editCoverage = (cv: Coverage) => setDraft({ coverage: cv, date: cv.date, user_id: cv.user_id, slot_id: cv.slot_id });
  /** Chosen by a long press, as «الشبكة البرامجية»: while choosing, a tap adds / removes one */
  const [selected, setSelected] = useState<number[]>([]);
  const toggleSelect = (id: number) => { setPickedMember(null); setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id])); };
  const clearSelection = () => setSelected([]);
  const pickMember = (id: number | null) => { setSelected([]); setPickedMember(id); };
  const [noteId, setNoteId] = useState<number | null>(null);

  /** Shown in its week (or gone from it when moved to another) */
  const put = (saved: Coverage) => setRange(r => {
    if (!r) return r;
    const rest = r.data.filter(c => c.id !== saved.id);
    return { ...r, data: saved.date >= r.from && saved.date <= r.to ? [...rest, { ...saved, span: saved.span || 1 }] : rest };
  });

  const save = async (input: CoverageInput, quiet = false) => {
    const form = new FormData();
    Object.entries(input).forEach(([k, v]) => {
      if (v === undefined || v === null || k === 'poster' || k === 'remove_poster') return;
      form.append(k, String(v));
    });
    if (input.poster) form.append('poster', input.poster);
    if (input.remove_poster) form.append('remove_poster', '1');
    try {
      // multipart: the client's default (JSON) would drop the poster
      const res = await client.post(input.id ? '/coverages/update' : '/coverages/create', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      put(res.data.data as Coverage);
      if (!quiet) showSnackbar('تم', input.id ? 'تم حفظ التعديلات' : 'تمت إضافة التغطية', '#10b981');
      return true;
    } catch (e) {
      fail(e, 'تعذر حفظ التغطية');
      return false;
    }
  };

  /** Dragged to another cell (its member and slot there, the same day), or stretched over more slots */
  const move = (c: Coverage, to: { user_id?: number; slot_id?: number; date?: string; span?: number }) => {
    if ((to.user_id ?? c.user_id) === c.user_id && (to.slot_id ?? c.slot_id) === c.slot_id && (to.date ?? c.date) === c.date && (to.span ?? c.span) === c.span) return;
    // Shown there at once; the server's answer replaces it
    const place = placeOf({ ...c, ...to }, range?.slots || []);
    put({ ...c, ...to, from: place.from || c.from, to: place.to || c.to });
    save({ id: c.id, ...to }, true).then(ok => { if (!ok) put(c); });
  };

  /** Dropped on another day's chip: there, same member and time */
  const moveTo = (id: number, date: string) => {
    const cv = range?.data.find(x => x.id === id);
    if (cv) move(cv, { date });
  };

  const remove = async (id: number) => {
    try {
      await client.post('/coverages/delete', { id });
      setRange(r => (r ? { ...r, data: r.data.filter(c => c.id !== id) } : r));
      setSelected(s => s.filter(x => x !== id));
      return true;
    } catch (e) {
      fail(e, 'تعذر حذف التغطية');
      return false;
    }
  };

  /** Its evaluation, each part on its own: its state (done, cancelled, none again) and the note */
  const evaluate = async (id: number, change: { status?: CoverageStatus | null; note?: string | null }) => {
    try {
      const res = await client.post('/coverages/evaluate', { id, ...change });
      put(res.data.data as Coverage);
      return true;
    } catch (e) {
      fail(e, 'تعذر حفظ التقييم');
      return false;
    }
  };

  // Another day: nothing chosen
  const goTo = (d: string) => { setSelected([]); setPickedMember(null); setDate(d); };
  return { date, setDate: goTo, range, loading, dayList, countOn, allowed, draft, setDraft, openCoverage, viewing, setViewing, editCoverage, selected, toggleSelect, clearSelection, noteId, setNoteId, save, move, moveTo, remove, evaluate, refresh, canOrder, canEditMember, canPick: canOrder || canEditMember, pickedMember, pickMember, moveMember };
};

export type CoveragesController = ReturnType<typeof useCoverages>;
