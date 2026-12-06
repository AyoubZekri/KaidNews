import React, { useEffect, useRef, useState } from 'react';
import { Search, ChevronRight, ChevronLeft, ChevronDown, Clock, Trash2, X, Loader2, CalendarDays, CalendarSearch, Check } from 'lucide-react';
import { MobileSheet } from '../../Mobile/widgets/MobileSheet';
import { TopbarSearch } from '../../widget/TopbarSearch';
import '../../Mobile/MobileMembers/MobileMembers.css';
import { DeleteScopeDialog, type DeleteScope } from './DeleteScopeDialog';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { useProgram } from './ProgramController';
import { ProgramGrid, DRAG } from './ProgramGrid';
import { EntryDialog } from './EntryDialog';
import { SlotsDialog } from './SlotsDialog';
import { MyDay } from './MyDay';
import { TeamDay } from './TeamDay';
import { addDays, shortDate, WEEK_DAYS } from './program_model';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import './Program.css';

/**
 * «الشبكة البرامجية»: the week's days on top (today chosen) with «الفترات» beside them, the team's grid of the chosen
 * day (computer) or each member's card (phone). An activity is added from its cell (+). Without the team's view
 * (program.view), one's own day.
 */
export const Program: React.FC = () => {
  const c = useProgram();
  const mobile = useIsMobile();
  const [editingSlots, setEditingSlots] = useState(false);
  const [dropDay, setDropDay] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [askingDelete, setAskingDelete] = useState(false);
  const [pickingDay, setPickingDay] = useState(false);
  const chosen = c.selected.length;

  // Escape: stop choosing
  useEffect(() => {
    if (!chosen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') c.clearSelection(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chosen]); // eslint-disable-line react-hooks/exhaustive-deps -- c.clearSelection is stable in effect

  const removeChosen = async (scope: DeleteScope) => {
    setDeleting(true);
    await c.deleteSelected(scope);
    setDeleting(false);
  };
  const week = c.week;
  const team = Boolean(week?.all);
  // The search by member
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const members = (week?.members || []).filter(m => !q || m.name.toLowerCase().includes(q));
  const myEntries = c.dayEntries.filter(e => e.user_id === c.me);

  const days = week ? Array.from({ length: 7 }, (_, i) => addDays(week.from, i)) : [];
  const countOn = (d: string) => (week?.entries || []).filter(e => e.date === d && (team || e.user_id === c.me)).length;

  // An activity dragged onto another day: moved there (same member and time)
  const dragOverDay = (e: React.DragEvent, d: string) => {
    if (!e.dataTransfer.types.includes(DRAG) || d === c.date) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropDay !== d) setDropDay(d);
  };
  const dropOnDay = (e: React.DragEvent, d: string) => {
    setDropDay(null);
    const entry = (week?.entries || []).find(x => x.id === Number(e.dataTransfer.getData(DRAG)));
    if (!entry || entry.date === d) return;
    e.preventDefault();
    c.moveEntry(entry, { date: d });
  };

  // Straight to any day: the date picker (its week loads, that day chosen)
  const dateInput = useRef<HTMLInputElement>(null);
  const openDatePicker = () => {
    const input = dateInput.current;
    if (!input) return;
    try { input.showPicker(); } catch { input.focus(); input.click(); }
  };
  // The field beside the button (not inside it), let go once a day is chosen: the phone does not open it again
  const goToDay = (
    <span className="pg-go-day">
      <button type="button" className="pg-tool pg-go-day-btn" onClick={openDatePicker} title="الذهاب إلى يوم" aria-label="الذهاب إلى يوم">
        <CalendarSearch size={22} />
      </button>
      <input
        ref={dateInput}
        type="date"
        className="pg-go-day-input"
        value={c.date}
        tabIndex={-1}
        aria-hidden="true"
        onChange={e => {
          const day = e.target.value;
          e.target.blur();
          if (day) { c.setDate(day); setPickingDay(false); }
        }}
      />
    </span>
  );

  const slotsButton = team && c.allowed('slots') && (
    <button type="button" className="pg-tool" onClick={() => setEditingSlots(true)}><Clock size={16} />الفترات</button>
  );

  // The phone: the chosen day in one button; the week's days in a bottom sheet
  // The chosen day's name from its date (right even while its week loads): Saturday first
  const dayIndex = (new Date(`${c.date}T00:00:00`).getDay() + 1) % 7;
  const phoneDays = (
    <div className="pg-days-row">
      <button type="button" className="pg-day-picker" onClick={() => setPickingDay(true)} aria-haspopup="dialog">
        <span className="pg-day-picker-icon"><CalendarDays size={18} /></span>
        <span className="pg-day-picker-text">
          <strong>{WEEK_DAYS[dayIndex]}</strong>
          <small>{c.date === week?.today ? `اليوم · ${shortDate(c.date)}` : shortDate(c.date)}</small>
        </span>
        <ChevronDown size={18} className="pg-day-picker-caret" />
      </button>
      {goToDay}
    </div>
  );

  const daySheet = pickingDay && week && (
    <MobileSheet title="اختر اليوم" onClose={() => setPickingDay(false)}>
      <div className="pg-sheet-week">
        <button type="button" className="pg-week-btn" onClick={c.prevWeek} aria-label="الأسبوع السابق"><ChevronRight size={18} /></button>
        <strong>{shortDate(week.from)} – {shortDate(week.to)}</strong>
        <button type="button" className="pg-week-btn" onClick={c.nextWeek} aria-label="الأسبوع القادم"><ChevronLeft size={18} /></button>
      </div>
      <div className="pg-sheet-days" role="listbox" aria-label="أيام الأسبوع">
        {days.map((d, i) => (
          <button
            key={d}
            type="button"
            role="option"
            aria-selected={d === c.date}
            className={`pg-sheet-day ${d === c.date ? 'on' : ''}`}
            onClick={() => { c.setDate(d); setPickingDay(false); }}
          >
            <span className="pg-sheet-day-text">
              <strong>{WEEK_DAYS[i]}</strong>
              <small>{shortDate(d)}{d === week.today ? ' · اليوم' : ''}</small>
            </span>
            {countOn(d) > 0 && <em>{countOn(d)} {countOn(d) === 1 ? 'نشاط' : 'أنشطة'}</em>}
            {d === c.date && <Check size={18} className="pg-sheet-day-check" />}
          </button>
        ))}
      </div>
    </MobileSheet>
  );

  const dayChips = mobile ? phoneDays : (
    <div className="pg-days-row">
      <div className="pg-days" role="tablist" aria-label="أيام الأسبوع">
        <button type="button" className="pg-week-btn" onClick={c.prevWeek} aria-label="الأسبوع السابق" title="الأسبوع السابق"><ChevronRight size={18} /></button>
        {days.map((d, i) => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={d === c.date}
            className={`pg-day ${d === c.date ? 'on' : ''} ${d === week?.today ? 'today' : ''} ${dropDay === d ? 'drop' : ''}`}
            onClick={() => c.setDate(d)}
            onDragOver={e => dragOverDay(e, d)}
            onDragLeave={() => setDropDay(x => (x === d ? null : x))}
            onDrop={e => dropOnDay(e, d)}
          >
            <strong>{WEEK_DAYS[i]}</strong>
            <small>{d === week?.today ? 'اليوم' : shortDate(d)}</small>
            {countOn(d) > 0 && <em>{countOn(d)}</em>}
          </button>
        ))}
        <button type="button" className="pg-week-btn" onClick={c.nextWeek} aria-label="الأسبوع القادم" title="الأسبوع القادم"><ChevronLeft size={18} /></button>
      </div>
      {goToDay}
      {/* The day's slots (the grid's columns), beside the days */}
      {slotsButton}
    </div>
  );

  const body = !week ? null : team
    ? (q && members.length === 0 ? <p className="pg-no-member">لا يوجد عضو بهذا الاسم.</p> : mobile ? <TeamDay c={c} members={members} /> : <ProgramGrid c={c} members={members} />)
    : <MyDay entries={myEntries} slots={week.slots} today={c.date === week.today} />;

  // Activities chosen by a long press: how many, and deleting them together
  const selectionBar = chosen > 0 && (
    <div className={`pg-select-bar ${mobile ? 'phone' : ''}`} role="toolbar" aria-label="الأنشطة المحددة">
      <button type="button" className="pg-select-close" onClick={c.clearSelection} aria-label="إلغاء التحديد"><X size={18} /></button>
      <strong>{chosen === 1 ? 'نشاط واحد محدد' : `${chosen} أنشطة محددة`}</strong>
      <button type="button" className="pg-select-delete" onClick={() => setAskingDelete(true)} disabled={deleting}>
        {deleting ? <Loader2 size={17} className="tk-spin" /> : <Trash2 size={17} />}حذف
      </button>
    </div>
  );

  const overlays = (
    <>
      {selectionBar}
      {daySheet}
      {askingDelete && chosen > 0 && (
        <DeleteScopeDialog
          count={chosen}
          onConfirm={removeChosen}
          onClose={() => setAskingDelete(false)}
        />
      )}
      {c.draft && week && <EntryDialog key={c.draft.entry?.id ?? `${c.draft.user_id}-${c.draft.slot_id}`} c={c} mobile={mobile} />}
      {editingSlots && week && <SlotsDialog c={c} mobile={mobile} onClose={() => setEditingSlots(false)} />}
    </>
  );

  if (mobile) {
    return (
      <div className="pg-page phone tk-scope">
        <MobileAppBar title="الشبكة البرامجية" />
        <div className="pg-phone-top">
          {dayChips}
          {team && (
            <label className="mm-search pg-search">
              <Search size={18} />
              <input type="search" placeholder="ابحث عن عضو..." value={query} onChange={e => setQuery(e.target.value)} />
            </label>
          )}
        </div>
        {c.loading && !week ? <MobileLoader text="جاري تحميل الشبكة البرامجية..." /> : body}
        {/* «الفترات» at the bottom, as the home page's «مهمة جديدة» (hidden while activities are chosen) */}
        {team && c.allowed('slots') && !chosen && (
          <button type="button" className="tk-fab" onClick={() => setEditingSlots(true)} aria-label="الفترات" title="الفترات"><Clock size={24} /></button>
        )}
        {overlays}
      </div>
    );
  }

  return (
    <div className="pg-page tk-scope">
      <div className="pg-top pg-sticky">{dayChips}</div>
      {team && <TopbarSearch value={query} onChange={setQuery} placeholder="ابحث عن عضو..." />}
      {c.loading && !week ? (
        <div className="loading-container" style={{ padding: '64px 0' }}>
          <div className="premium-loader"><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-dot"></div></div>
          <p className="loading-text">جاري تحميل الشبكة البرامجية...</p>
        </div>
      ) : body}
      {overlays}
    </div>
  );
};
