import React, { useEffect, useRef, useState } from 'react';
import { Search, Pencil, ArrowDown, ArrowUp, ChevronRight, ChevronLeft, ChevronDown, Clock, Trash2, X, Loader2, CalendarDays, CalendarSearch, Check, LayoutTemplate } from 'lucide-react';
import { MobileSheet } from '../../Mobile/widgets/MobileSheet';
import { TopbarSearch } from '../../widget/TopbarSearch';
import '../../Mobile/MobileMembers/MobileMembers.css';
import { DeleteScopeDialog, type CancelScope, type DeleteScope } from './DeleteScopeDialog';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { useProgram } from './ProgramController';
import { ProgramGrid, DRAG, copying } from './ProgramGrid';
import { EntryDialog } from './EntryDialog';
import { SlotsDialog } from './SlotsDialog';
import { MemberEdit } from './MemberEdit';
import { MyDay } from './MyDay';
import { TeamDay } from './TeamDay';
import { ParkedTray } from './ParkedTray';
import { TemplatesDialog } from './TemplatesDialog';
import { MODEL_WEEK, shortDate, TEMPLATE_COLORS, WEEK_DAYS, addDays, type Template } from './program_model';

const MONTHS = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTH_WEEKS = ['الأسبوع الأول', 'الأسبوع الثاني', 'الأسبوع الثالث', 'الأسبوع الرابع'];
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import './Program.css';

/**
 * «الشبكة البرامجية»: the week's days on top (today chosen) with «الفترات» beside them, the team's grid of the chosen
 * day (computer) or each member's card (phone). An activity is added from its cell (+). Without the team's view
 * (program.view), one's own day.
 */
export const Program: React.FC = () => {
  const mobile = useIsMobile();
  // A template edited (its model week, in the grid itself), the templates' window, the grid reloaded after a season
  const [editing, setEditing] = useState<Template | null>(null);
  const [managing, setManaging] = useState(false);
  const [reload, setReload] = useState(0);
  const [shownDate, setShownDate] = useState('');
  return (
    <>
      {editing
        ? <ProgramView key={`t${editing.id}`} template={editing} onExit={() => { setEditing(null); setManaging(true); }} />
        : <ProgramView key="grid" reload={reload} onTemplates={d => { setShownDate(d); setManaging(true); }} />}
      {managing && (
        <TemplatesDialog
          mobile={mobile}
          date={shownDate}
          onClose={() => setManaging(false)}
          onEdit={t => { setManaging(false); setEditing(t); }}
          onChanged={() => setReload(n => n + 1)}
        />
      )}
    </>
  );
};

/** The grid, or a template's model week (its days by name only, no month) */
const ProgramView: React.FC<{ template?: Template; onExit?: () => void; onTemplates?: (date: string) => void; reload?: number }> = ({ template, onExit, onTemplates, reload }) => {
  const c = useProgram(template?.id);
  const mobile = useIsMobile();
  const tpl = Boolean(template);
  // A season applied or cancelled: the grid again
  useEffect(() => { if (reload) c.refresh(); }, [reload]); // eslint-disable-line react-hooks/exhaustive-deps -- on the signal only
  const [editingSlots, setEditingSlots] = useState(false);
  const [dropDay, setDropDay] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [askingDelete, setAskingDelete] = useState(false);
  const [pickingDay, setPickingDay] = useState(false);
  // The month's name tapped: a year (before / after) and its twelve months to choose from
  const [pickYear, setPickYear] = useState<number | null>(null);
  const monthBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pickYear === null) return;
    const away = (e: PointerEvent) => { if (!monthBox.current?.contains(e.target as Node)) setPickYear(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPickYear(null); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [pickYear]);
  const chosen = c.selected.length;

  const picked = c.pickedMember;
  // The member whose information is being edited
  const [editingMember, setEditingMember] = useState<number | null>(null);

  // Escape: stop choosing
  useEffect(() => {
    if (!chosen && picked === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') c.pickMember(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chosen, picked]); // eslint-disable-line react-hooks/exhaustive-deps -- c.pickMember only sets state

  const removeChosen = async (scope: DeleteScope | CancelScope) => {
    setDeleting(true);
    await c.deleteSelected(scope as DeleteScope);
    setDeleting(false);
  };
  const week = c.week;
  const team = Boolean(week?.all);
  // The search by member
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const members = (week?.members || []).filter(m => !q || m.name.toLowerCase().includes(q));
  const myEntries = c.dayEntries.filter(e => e.user_id === c.me);

  // The chosen month's week: from the month's 1st, its days shared evenly by its four weeks (31 days: 8, 8, 8, 7;
  // 30: 8, 8, 7, 7; 28: 7 each), whatever day it starts on
  const [y, m, dd] = c.date.split('-').map(Number);
  const monthEnd = new Date(y, m, 0).getDate();
  const weekStarts = [0, 1, 2, 3].map(i => i * Math.floor(monthEnd / 4) + Math.min(i, monthEnd % 4) + 1);
  const weekOf = weekStarts.filter(st => st <= dd).length;
  const pad = (n: number) => String(n).padStart(2, '0');
  const ymd = (yy: number, mm: number, d: number) => { const t = new Date(yy, mm - 1, d); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
  const firstDay = weekStarts[weekOf - 1];
  const lastDay = weekOf === 4 ? monthEnd : weekStarts[weekOf] - 1;
  // A template: its model week, Saturday to Friday
  const days = tpl
    ? Array.from({ length: 7 }, (_, i) => addDays(MODEL_WEEK, i))
    : Array.from({ length: lastDay - firstDay + 1 }, (_, i) => ymd(y, m, firstDay + i));
  // A day of a season (a template applied then): its color under the day
  const seasonOf = (d: string) => (week?.seasons || []).find(s => d >= s.from && d <= s.to);
  /** A day's name from its date (Saturday first in WEEK_DAYS) */
  const nameOf = (d: string) => WEEK_DAYS[(new Date(`${d}T00:00:00`).getDay() + 1) % 7];
  // The month's week before / after (the 4th's next: the next month's 1st)
  const prevWeek = () => {
    if (weekOf > 1) return c.setDate(ymd(y, m, weekStarts[weekOf - 2]));
    // The month before: its 4th week's first day
    const prevEnd = new Date(y, m - 1, 0).getDate();
    c.setDate(ymd(y, m - 1, 3 * Math.floor(prevEnd / 4) + Math.min(3, prevEnd % 4) + 1));
  };
  const nextWeek = () => c.setDate(weekOf < 4 ? ymd(y, m, weekStarts[weekOf]) : ymd(y, m + 1, 1));
  const countOn = (d: string) => (week?.entries || []).filter(e => e.date === d && (team || e.user_id === c.me)).length;

  // An activity dragged onto another day: moved there (same member and time)
  const dragOverDay = (e: React.DragEvent, d: string) => {
    if (!e.dataTransfer.types.includes(DRAG) || d === c.date) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = copying(e) ? 'copy' : 'move';
    if (dropDay !== d) setDropDay(d);
  };
  const dropOnDay = (e: React.DragEvent, d: string) => {
    setDropDay(null);
    const entry = (week?.entries || []).find(x => x.id === Number(e.dataTransfer.getData(DRAG)));
    if (!entry || entry.date === d) return;
    e.preventDefault();
    if (copying(e)) c.copyEntry(entry, { date: d });
    else c.moveEntry(entry, { date: d });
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

  // On top: the month (its name, the one before / after), then its four weeks; a week chosen: its days, its 1st chosen
  const [todayY, todayM] = (week?.today || '').split('-').map(Number);
  const goMonth = (step: number) => {
    const next = new Date(y, m - 1 + step, 1);
    c.setDate(`${next.getFullYear()}-${pad(next.getMonth() + 1)}-01`);
  };
  const monthWeeks = (
    <div className={`pg-month ${mobile ? 'phone' : ''}`}>
      <div className="pg-month-name">
        <button type="button" className="pg-week-btn" onClick={() => goMonth(-1)} aria-label="الشهر السابق" title="الشهر السابق"><ChevronRight size={18} /></button>
        <div className="pg-month-pick" ref={monthBox}>
          <button type="button" className={`pg-month-label ${pickYear !== null ? 'open' : ''}`} onClick={() => setPickYear(p => (p === null ? y : null))} aria-haspopup="dialog" aria-expanded={pickYear !== null} title="اختيار الشهر والسنة">
            {MONTHS[m - 1]} {y}<ChevronDown size={16} />
          </button>
          {pickYear !== null && (
            <div className="pg-month-pop" role="dialog" aria-label="اختيار الشهر والسنة">
              <div className="pg-month-pop-year">
                <button type="button" onClick={() => setPickYear(v => (v ?? y) - 1)} aria-label="السنة السابقة"><ChevronRight size={18} /></button>
                <strong>{pickYear}</strong>
                <button type="button" onClick={() => setPickYear(v => (v ?? y) + 1)} aria-label="السنة القادمة"><ChevronLeft size={18} /></button>
              </div>
              <div className="pg-month-pop-grid">
                {MONTHS.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    className={`${pickYear === y && i + 1 === m ? 'on' : ''} ${pickYear === todayY && i + 1 === todayM ? 'now' : ''}`}
                    onClick={() => { c.setDate(ymd(pickYear, i + 1, 1)); setPickYear(null); }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <button type="button" className="pg-week-btn" onClick={() => goMonth(1)} aria-label="الشهر القادم" title="الشهر القادم"><ChevronLeft size={18} /></button>
      </div>
      <div className="pg-month-weeks" role="tablist" aria-label="أسابيع الشهر">
        {MONTH_WEEKS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={weekOf === i + 1}
            className={`pg-month-week ${weekOf === i + 1 ? 'on' : ''}`}
            onClick={() => c.setDate(ymd(y, m, weekStarts[i]))}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );

  const slotsButton = team && c.allowed('slots') && (
    <button type="button" className="pg-tool" onClick={() => setEditingSlots(true)}><Clock size={16} />الفترات</button>
  );
  const templatesButton = !tpl && team && c.allowed('templates') && (
    <button type="button" className="pg-tool" onClick={() => onTemplates?.(c.date)} title="النماذج والمواسم"><LayoutTemplate size={16} />النماذج</button>
  );
  // A template: its name, and back to the grid
  const templateHead = template && (
    <div className={`pg-tpl-head ${mobile ? 'phone' : ''}`}>
      <button type="button" className="pg-tool" onClick={onExit}><ChevronRight size={17} />رجوع</button>
      <span className="pg-tpl-dot" style={{ background: TEMPLATE_COLORS[template.color] || TEMPLATE_COLORS.gray }} />
      <strong>نموذج {template.name}</strong>
    </div>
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
          {!tpl && <small>{c.date === week?.today ? `اليوم · ${shortDate(c.date)}` : shortDate(c.date)}</small>}
        </span>
        <ChevronDown size={18} className="pg-day-picker-caret" />
      </button>
      {!tpl && goToDay}
      {templatesButton && <button type="button" className="pg-tool pg-go-day-btn" onClick={() => onTemplates?.(c.date)} aria-label="النماذج" title="النماذج"><LayoutTemplate size={20} /></button>}
    </div>
  );

  const daySheet = pickingDay && week && (
    <MobileSheet title="اختر اليوم" onClose={() => setPickingDay(false)}>
      {!tpl && (
        <div className="pg-sheet-week">
          <button type="button" className="pg-week-btn" onClick={prevWeek} aria-label="الأسبوع السابق"><ChevronRight size={18} /></button>
          <strong>{shortDate(days[0])} – {shortDate(days[days.length - 1])}</strong>
          <button type="button" className="pg-week-btn" onClick={nextWeek} aria-label="الأسبوع القادم"><ChevronLeft size={18} /></button>
        </div>
      )}
      <div className="pg-sheet-days" role="listbox" aria-label="أيام الأسبوع">
        {days.map(d => (
          <button
            key={d}
            type="button"
            role="option"
            aria-selected={d === c.date}
            className={`pg-sheet-day ${d === c.date ? 'on' : ''}`}
            onClick={() => { c.setDate(d); setPickingDay(false); }}
          >
            <span className="pg-sheet-day-text">
              <strong>{nameOf(d)}</strong>
              {!tpl && <small>{shortDate(d)}{d === week.today ? ' · اليوم' : ''}</small>}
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
        {!tpl && <button type="button" className="pg-week-btn" onClick={prevWeek} aria-label="الأسبوع السابق" title="الأسبوع السابق"><ChevronRight size={18} /></button>}
        {days.map(d => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={d === c.date}
            className={`pg-day ${d === c.date ? 'on' : ''} ${d === week?.today ? 'today' : ''} ${dropDay === d ? 'drop' : ''} ${seasonOf(d) ? 'in-season' : ''}`}
            style={seasonOf(d) ? { '--sc': TEMPLATE_COLORS[seasonOf(d)!.color] || TEMPLATE_COLORS.gray } as React.CSSProperties : undefined}
            onClick={() => c.setDate(d)}
            onDragOver={e => dragOverDay(e, d)}
            onDragLeave={() => setDropDay(x => (x === d ? null : x))}
            onDrop={e => dropOnDay(e, d)}
          >
            <strong>{nameOf(d)}</strong>
            {!tpl && <small>{d === week?.today ? 'اليوم' : shortDate(d)}</small>}
            {countOn(d) > 0 && <em>{countOn(d)}</em>}
          </button>
        ))}
        {!tpl && <button type="button" className="pg-week-btn" onClick={nextWeek} aria-label="الأسبوع القادم" title="الأسبوع القادم"><ChevronLeft size={18} /></button>}
      </div>
      {!tpl && goToDay}
      {/* The day's slots (the grid's columns), beside the days; the templates */}
      {slotsButton}
      {templatesButton}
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

  // A member chosen by a long press: their information edited, or up / down, one place among those shown
  const place = members.findIndex(x => x.id === picked);
  const moveBy = (step: -1 | 1) => {
    const to = members[place + step];
    if (picked === null || !to) return;
    c.moveMember(picked, to.id, step > 0);
    // Kept in sight as it goes
    window.setTimeout(() => document.querySelector(`[data-member="${picked}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
  };
  const memberBar = place >= 0 && c.canPick && (
    <div className={`pg-select-bar ${mobile ? 'phone' : ''}`} role="toolbar" aria-label="العضو المحدد">
      <button type="button" className="pg-select-close" onClick={() => c.pickMember(null)} aria-label="إلغاء التحديد"><X size={18} /></button>
      <strong>{members[place].name}</strong>
      {c.canEditMember && (
        <button type="button" className="pg-select-edit" onClick={() => { setEditingMember(members[place].id); c.pickMember(null); }} aria-label="تعديل العضو" title="تعديل العضو">
          <Pencil size={17} />{!mobile && 'تعديل'}
        </button>
      )}
      {c.canOrder && <span className="pg-order-btns">
        <button type="button" onClick={() => moveBy(-1)} disabled={place === 0} aria-label="طلوع" title="طلوع"><ArrowUp size={19} /></button>
        <button type="button" onClick={() => moveBy(1)} disabled={place === members.length - 1} aria-label="هبوط" title="هبوط"><ArrowDown size={19} /></button>
      </span>}
    </div>
  );

  const overlays = (
    <>
      {selectionBar}
      {memberBar}
      {editingMember !== null && <MemberEdit key={editingMember} id={editingMember} onClose={() => { setEditingMember(null); c.refresh(); }} />}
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
        <MobileAppBar title={template ? `نموذج ${template.name}` : 'الشبكة البرامجية'} />
        <div className="pg-phone-top">
          {template ? templateHead : monthWeeks}
          {dayChips}
          {team && (
            <label className="mm-search pg-search">
              <Search size={18} />
              <input type="search" placeholder="ابحث عن عضو..." value={query} onChange={e => setQuery(e.target.value)} />
            </label>
          )}
        </div>
        {c.loading && !week ? <MobileLoader text="جاري تحميل الشبكة البرامجية..." /> : body}
        {team && !tpl && <ParkedTray c={c} mobile weekEnd={days[days.length - 1] || c.date} />}
        {/* «الفترات» at the bottom, as the home page's «مهمة جديدة» (hidden while activities are chosen) */}
        {team && c.allowed('slots') && !chosen && picked === null && (
          <button type="button" className="tk-fab" onClick={() => setEditingSlots(true)} aria-label="الفترات" title="الفترات"><Clock size={24} /></button>
        )}
        {overlays}
      </div>
    );
  }

  return (
    <div className="pg-page tk-scope">
      <div className="pg-top pg-sticky">{template ? templateHead : monthWeeks}{dayChips}</div>
      {team && <TopbarSearch value={query} onChange={setQuery} placeholder="ابحث عن عضو..." />}
      {c.loading && !week ? (
        <div className="loading-container" style={{ padding: '64px 0' }}>
          <div className="premium-loader"><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-ring"></div><div className="loader-dot"></div></div>
          <p className="loading-text">جاري تحميل الشبكة البرامجية...</p>
        </div>
      ) : body}
      {team && !tpl && <ParkedTray c={c} mobile={false} weekEnd={days[days.length - 1] || c.date} />}
      {overlays}
    </div>
  );
};
