import React, { useEffect, useState } from 'react';
import { CalendarDays, CalendarRange } from 'lucide-react';
import client from '../../../core/api/client';
import { useAuth } from '../../../core/context/AuthContext';
import { useCan } from '../../../core/functions/useCan';
import { AppSelect } from '../../shared/FormBits';
import { localToday, typeMeta, type ActivityType } from '../Program/program_model';
import { MONTHS } from '../Payments/paymentText';
import '../Program/Program.css';

interface Services { done: number; total: number; types: { type: ActivityType; done: number; total: number }[] }

/** The program's first year */
const FIRST_YEAR = 2026;
const MONTH_OPTIONS = [{ value: 'all', label: 'كل الأشهر' }, ...MONTHS];

/** The days of a month, or of the whole year (month «all») */
const rangeOf = (year: string, month: string) => {
  if (month === 'all') return { from: `${year}-01-01`, to: `${year}-12-31` };
  const last = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return { from: `${year}-${month}-01`, to: `${year}-${month}-${last}` };
};

/** On a computer, a list just opened at the window's bottom: scrolled into sight */
const showList = (e: React.MouseEvent) => {
  const field = (e.target as HTMLElement).closest('.modern-form-group');
  window.setTimeout(() => field?.querySelector(':scope > div:nth-of-type(2)')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30);
};

/** What the member did in «الشبكة البرامجية», by the activities' type: done out of those whose time has come */
export const MemberServices: React.FC<{ memberId: string; mobile: boolean }> = ({ memberId, mobile }) => {
  const can = useCan();
  const me = useAuth().user?.id;
  const allowed = can('program') || String(me) === String(memberId);
  const [thisYear, thisMonth] = localToday().split('-').map(Number);
  const [year, setYear] = useState(String(thisYear));
  const [month, setMonth] = useState(String(thisMonth).padStart(2, '0'));
  const years = Array.from({ length: Math.max(1, thisYear - FIRST_YEAR + 1) }, (_, i) => String(thisYear - i));
  // Each answer with what it was asked for: another month's is never shown
  const key = `${memberId}/${year}/${month}`;
  const [answer, setAnswer] = useState<{ key: string; data?: Services; hidden?: boolean } | null>(null);

  useEffect(() => {
    if (!allowed) return;
    let live = true;
    client.get('/program/members/services', { params: { user_id: memberId, ...rangeOf(year, month) } })
      .then(res => { if (live) setAnswer({ key, data: res.data as Services }); })
      // A leader's are theirs alone (404): no section
      .catch(e => { if (live) setAnswer({ key, hidden: [403, 404].includes(e?.response?.status) }); });
    return () => { live = false; };
  }, [allowed, memberId, year, month, key]);

  const now = answer?.key === key ? answer : null;
  if (!allowed || now?.hidden) return null;
  const data = now?.data;

  return (
    <section className="mdt-serv">
      <header>
        <h4>الخدمات</h4>
        {data && data.total > 0 && <span>أنجز <b>{data.done}</b> من {data.total}</span>}
      </header>
      <div className="mdt-serv-when" onClick={mobile ? undefined : showList}>
        <AppSelect mobile={mobile} label="السنة" icon={CalendarRange} value={year} options={years.map(y => ({ value: y, label: y }))} onChange={setYear} />
        <AppSelect mobile={mobile} label="الشهر" icon={CalendarDays} value={month} options={MONTH_OPTIONS} onChange={setMonth} />
      </div>
      {!data ? <p>{now ? 'تعذر التحميل' : 'جاري التحميل...'}</p> : data.types.length === 0 ? <p>لا توجد خدمات</p> : (
        <ul>
          {data.types.map(t => {
            const meta = typeMeta(t.type);
            return (
              <li key={t.type} className={`pg-tone-${meta.tone}`}>
                <i><meta.icon size={17} /></i>
                <span>{t.type === 'other' ? 'بدون نوع' : meta.label}</span>
                <b>{t.done}<small> من {t.total}</small></b>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
