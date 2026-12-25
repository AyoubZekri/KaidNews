import React, { useEffect, useRef, useState } from 'react';
import { COVERAGE_DRAG } from './coverage_model';
import { ChevronRight, ChevronLeft, ChevronDown, CalendarDays, CalendarSearch, Check } from 'lucide-react';
import { MobileSheet } from '../../Mobile/widgets/MobileSheet';
import { shortDate, WEEK_DAYS } from '../Program/program_model';

const MONTHS = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTH_WEEKS = ['الأسبوع الأول', 'الأسبوع الثاني', 'الأسبوع الثالث', 'الأسبوع الرابع'];

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (yy: number, mm: number, d: number) => { const t = new Date(yy, mm - 1, d); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
/** A day's name from its date (Saturday first in WEEK_DAYS) */
const nameOf = (d: string) => WEEK_DAYS[(new Date(`${d}T00:00:00`).getDay() + 1) % 7];

/**
 * The top of «تقويم التغطيات», as «الشبكة البرامجية»'s (no seasons): the month (its name, the one before / after, a
 * year's twelve months to choose from), its four weeks, then the chosen week's days — chips on the computer (each
 * with its count), one button and a bottom sheet on the phone — and straight to any day.
 */
export const WeekNav: React.FC<{
  date: string;
  today: string;
  setDate: (d: string) => void;
  countOn: (d: string) => number;
  mobile: boolean;
  /** Its words in the phone's day list: «تغطية / تغطيات» */
  unit?: [string, string];
  /** A coverage dragged onto another day's chip: moved there */
  onDropOn?: (date: string, id: number) => void;
}> = ({ date, today, setDate, countOn, mobile, unit = ['تغطية', 'تغطيات'], onDropOn }) => {
  const [dropDay, setDropDay] = useState<string | null>(null);
  const dropProps = (d: string) => (onDropOn && d !== date ? {
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes(COVERAGE_DRAG)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (dropDay !== d) setDropDay(d);
    },
    onDragLeave: () => setDropDay(x => (x === d ? null : x)),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDropDay(null);
      const id = Number(e.dataTransfer.getData(COVERAGE_DRAG));
      if (id) onDropOn(d, id);
    },
  } : {});
  const [pickingDay, setPickingDay] = useState(false);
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

  // The chosen month's week: from the month's 1st, its days shared evenly by its four weeks
  const [y, m, dd] = date.split('-').map(Number);
  const monthEnd = new Date(y, m, 0).getDate();
  const weekStarts = [0, 1, 2, 3].map(i => i * Math.floor(monthEnd / 4) + Math.min(i, monthEnd % 4) + 1);
  const weekOf = weekStarts.filter(st => st <= dd).length;
  const firstDay = weekStarts[weekOf - 1];
  const lastDay = weekOf === 4 ? monthEnd : weekStarts[weekOf] - 1;
  const days = Array.from({ length: lastDay - firstDay + 1 }, (_, i) => ymd(y, m, firstDay + i));
  const prevWeek = () => {
    if (weekOf > 1) return setDate(ymd(y, m, weekStarts[weekOf - 2]));
    const prevEnd = new Date(y, m - 1, 0).getDate();
    setDate(ymd(y, m - 1, 3 * Math.floor(prevEnd / 4) + Math.min(3, prevEnd % 4) + 1));
  };
  const nextWeek = () => setDate(weekOf < 4 ? ymd(y, m, weekStarts[weekOf]) : ymd(y, m + 1, 1));
  const goMonth = (step: number) => {
    const next = new Date(y, m - 1 + step, 1);
    setDate(`${next.getFullYear()}-${pad(next.getMonth() + 1)}-01`);
  };
  const [todayY, todayM] = today.split('-').map(Number);

  // Straight to any day: the date picker
  const dateInput = useRef<HTMLInputElement>(null);
  const openDatePicker = () => {
    const input = dateInput.current;
    if (!input) return;
    try { input.showPicker(); } catch { input.focus(); input.click(); }
  };
  const goToDay = (
    <span className="pg-go-day">
      <button type="button" className="pg-tool pg-go-day-btn" onClick={openDatePicker} title="الذهاب إلى يوم" aria-label="الذهاب إلى يوم">
        <CalendarSearch size={22} />
      </button>
      <input
        ref={dateInput}
        type="date"
        className="pg-go-day-input"
        value={date}
        tabIndex={-1}
        aria-hidden="true"
        onChange={e => {
          const day = e.target.value;
          e.target.blur();
          if (day) { setDate(day); setPickingDay(false); }
        }}
      />
    </span>
  );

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
                    onClick={() => { setDate(ymd(pickYear, i + 1, 1)); setPickYear(null); }}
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
            onClick={() => setDate(ymd(y, m, weekStarts[i]))}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );

  if (mobile) {
    const dayIndex = (new Date(`${date}T00:00:00`).getDay() + 1) % 7;
    return (
      <>
        {monthWeeks}
        <div className="pg-days-row">
          <button type="button" className="pg-day-picker" onClick={() => setPickingDay(true)} aria-haspopup="dialog">
            <span className="pg-day-picker-icon"><CalendarDays size={18} /></span>
            <span className="pg-day-picker-text">
              <strong>{WEEK_DAYS[dayIndex]}</strong>
              <small>{date === today ? `اليوم · ${shortDate(date)}` : shortDate(date)}</small>
            </span>
            <ChevronDown size={18} className="pg-day-picker-caret" />
          </button>
          {goToDay}
        </div>
        {pickingDay && (
          <MobileSheet title="اختر اليوم" onClose={() => setPickingDay(false)}>
            <div className="pg-sheet-week">
              <button type="button" className="pg-week-btn" onClick={prevWeek} aria-label="الأسبوع السابق"><ChevronRight size={18} /></button>
              <strong>{shortDate(days[0])} – {shortDate(days[days.length - 1])}</strong>
              <button type="button" className="pg-week-btn" onClick={nextWeek} aria-label="الأسبوع القادم"><ChevronLeft size={18} /></button>
            </div>
            <div className="pg-sheet-days" role="listbox" aria-label="أيام الأسبوع">
              {days.map(d => (
                <button
                  key={d}
                  type="button"
                  role="option"
                  aria-selected={d === date}
                  className={`pg-sheet-day ${d === date ? 'on' : ''}`}
                  onClick={() => { setDate(d); setPickingDay(false); }}
                >
                  <span className="pg-sheet-day-text">
                    <strong>{nameOf(d)}</strong>
                    <small>{shortDate(d)}{d === today ? ' · اليوم' : ''}</small>
                  </span>
                  {countOn(d) > 0 && <em>{countOn(d)} {countOn(d) === 1 ? unit[0] : unit[1]}</em>}
                  {d === date && <Check size={18} className="pg-sheet-day-check" />}
                </button>
              ))}
            </div>
          </MobileSheet>
        )}
      </>
    );
  }

  return (
    <>
      {monthWeeks}
      <div className="pg-days-row">
        <div className="pg-days" role="tablist" aria-label="أيام الأسبوع">
          <button type="button" className="pg-week-btn" onClick={prevWeek} aria-label="الأسبوع السابق" title="الأسبوع السابق"><ChevronRight size={18} /></button>
          {days.map(d => (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={d === date}
              className={`pg-day ${d === date ? 'on' : ''} ${d === today ? 'today' : ''} ${d < today ? 'cv-past-day' : ''} ${dropDay === d ? 'cv-drop-day' : ''}`}
              onClick={() => setDate(d)}
              {...dropProps(d)}
            >
              <strong>{nameOf(d)}</strong>
              <small>{d === today ? 'اليوم' : shortDate(d)}</small>
              {countOn(d) > 0 && <em>{countOn(d)}</em>}
            </button>
          ))}
          <button type="button" className="pg-week-btn" onClick={nextWeek} aria-label="الأسبوع القادم" title="الأسبوع القادم"><ChevronLeft size={18} /></button>
        </div>
        {goToDay}
      </div>
    </>
  );
};
