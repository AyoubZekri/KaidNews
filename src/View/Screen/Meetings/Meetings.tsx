import React, { useState } from 'react';
import { CalendarDays, Check, ChevronDown, Clock, Filter, Plus, Presentation, RefreshCw, Search, UsersRound, X } from 'lucide-react';
import { fileUrl } from '../../../LinkApi';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import defaultAvatar from '../../../assets/AVETER.png';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileSelect } from '../../Mobile/widgets/MobileSelect';
import { PageLoader } from '../../shared/PageLoader';
import { SidePanel } from '../../shared/SidePanel';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { ItemsPerPageSelector } from '../../widget/ItemsPerPageSelector';
import { Pagination } from '../../widget/Pagination';
import { StateIcon } from '../../widget/StateIcon';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import { MeetingForm } from './MeetingForm';
import { useMeetings } from './useMeetings';
import { FILTERS, dayText, filterMeetings, whenBadge, type Meeting, type MeetingFilter, type MeetingMember } from './meetingModel';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../Honors/Honors.css';
import './Meetings.css';

const Photo: React.FC<{ u: MeetingMember }> = ({ u }) => (
  <img className="mt-photo" src={u.photo ? fileUrl(u.photo) : defaultAvatar} alt="" title={u.name} loading="lazy" onError={e => { e.currentTarget.src = defaultAvatar; }} />
);

/** The first photos, then how many they are */
const Faces: React.FC<{ members: MeetingMember[] }> = ({ members }) => (
  <span className="mt-faces">
    <span>{members.slice(0, 4).map(u => <Photo key={u.id} u={u} />)}</span>
    <b>{members.length === 1 ? members[0].name : members.length === 2 ? 'عضوان' : members.length <= 10 ? `${members.length} أعضاء` : `${members.length} عضواً`}</b>
  </span>
);

const Badge: React.FC<{ m: Meeting; now: number }> = ({ m, now }) => {
  const b = whenBadge(m, now);
  return b && <span className={`mt-badge ${b.tone}`}>{b.label}</span>;
};

/** One meeting in full */
const Details: React.FC<{ m: Meeting; now: number; mobile: boolean; onClose: () => void }> = ({ m, now, mobile, onClose }) => (
  <SidePanel
    className="pg-entry-dlg tsk-add-dlg hn-dlg"
    mobile={mobile}
    icon={Presentation}
    title="تفاصيل الاجتماع"
    onClose={onClose}
    footer={mobile ? undefined : <button type="button" className="btn-cancel tk-dlg-btn" onClick={onClose}>إغلاق</button>}
  >
    <div className="hn-details">
      <section className="tk-card-box">
        <h3><Presentation size={16} />موضوع الاجتماع</h3>
        <p className="hn-details-goal">{m.topic}</p>
      </section>
      <section className="tk-card-box mt-details-when">
        <span><CalendarDays size={16} />{dayText(m)}</span>
        <span><Clock size={16} /><bdi>{m.time}</bdi></span>
        <Badge m={m} now={now} />
      </section>
      <section className="tk-card-box">
        <h3><UsersRound size={16} />الأعضاء ({m.members.length})</h3>
        <ul className="mt-people">
          {m.members.map(u => <li key={u.id}><Photo u={u} /><span><b>{u.name}</b>{u.position && <small>{u.position}</small>}</span></li>)}
        </ul>
      </section>
    </div>
  </SidePanel>
);

/**
 * «الاجتماعات»: a topic, its day and hour, and its members. A table on a computer, cards on a phone; a tap opens one,
 * a long press edits or deletes. Without «view», one's own only.
 */
export const Meetings: React.FC = () => {
  const c = useMeetings();
  const mobile = useIsMobile();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MeetingFilter>('all');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const visible = filterMeetings(c.meetings, query, filter, c.now);
  // One deleted on the last page: back to the one that exists
  const current = Math.min(page, Math.max(1, Math.ceil(visible.length / perPage)));
  const rowOf = (m: Meeting) => ({
    tabIndex: 0,
    ...c.select.rowProps(m, () => c.open(m)),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') c.open(m); },
  });
  const look = (m: Meeting) => `${c.select.enabled ? 'tsk-selectable' : ''} ${c.select.picked(m) ? 'tsk-picked' : ''}`;
  const topicOf = (m: Meeting) => (
    <span className="hn-who">
      {c.select.picked(m) && <span className="tsk-pick" aria-label="محدد"><Check size={12} strokeWidth={3} /></span>}
      <i aria-hidden="true"><Presentation size={17} /></i>
      <b>{m.topic}</b>
    </span>
  );

  const state = c.loading && !c.meetings.length ? <PageLoader mobile={mobile} text="جاري تحميل الاجتماعات..." />
    : c.error ? (
      <div className="tk-state">
        <StateIcon failed />
        <button type="button" className="tk-btn ghost sm" onClick={c.reload}><RefreshCw size={15} />إعادة المحاولة</button>
      </div>
    ) : visible.length === 0 ? <StateIcon /> : null;

  const overlays = (
    <>
      {c.viewing && <Details m={c.viewing} now={c.now} mobile={mobile} onClose={c.close} />}
      {c.form && <MeetingForm key={c.form.meeting?.id ?? 'new'} c={c} meeting={c.form.meeting} mobile={mobile} />}
      <TaskSelectionBar
        s={c.select} tasks={visible} mobile={mobile} of="meetings"
        onEdit={c.can('edit') ? id => c.openForm(c.meetings.find(m => m.id === id)) : undefined}
        onDelete={c.can('delete') ? c.remove : undefined}
      />
    </>
  );

  if (mobile) {
    return (
      <div className="tk-mpage tk-scope">
        <MobileAppBar title="الاجتماعات" />
        <div className="tk-toolbar tsk-sticky-m">
          <label className="tk-search">
            <Search size={17} />
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث بالموضوع أو العضو" />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="مسح البحث"><X size={15} /></button>}
          </label>
          <div className="tk-mfilters">
            <MobileSelect
              label="الاجتماعات"
              icon={Filter}
              value={filter}
              options={FILTERS.map(f => ({ ...f, hint: String(filterMeetings(c.meetings, query, f.value, c.now).length) }))}
              onChange={v => setFilter(v as MeetingFilter)}
              renderTrigger={openIt => (
                <button type="button" className={`tk-filter-btn ${filter !== 'all' ? 'active' : ''}`} onClick={openIt}>
                  <Filter size={15} />
                  <span><small>الاجتماعات</small><strong>{FILTERS.find(f => f.value === filter)?.label}</strong></span>
                  <ChevronDown size={15} />
                </button>
              )}
            />
          </div>
        </div>

        {state ?? (
          <div className="hn-cards">
            {visible.map(m => (
              <article key={m.id} className={`hn-card hn-card-open ${look(m)}`} role="button" {...rowOf(m)}>
                <header className="hn-card-top">
                  {topicOf(m)}
                  <span className="hn-card-side"><Badge m={m} now={c.now} /></span>
                </header>
                <span className="mt-card-when"><CalendarDays size={15} />{dayText(m)}<Clock size={15} /><bdi>{m.time}</bdi></span>
                <footer className="hn-card-foot"><Faces members={m.members} /></footer>
              </article>
            ))}
          </div>
        )}

        {c.can('add') && !c.select.active && (
          <button type="button" className="tk-fab" onClick={() => c.openForm()} aria-label="اجتماع جديد"><Plus size={22} strokeWidth={2.5} /></button>
        )}
        {overlays}
      </div>
    );
  }

  return (
    <div className="tk-page tk-scope">
      <div className="tk-actions-row tsk-sticky">
        <TopbarSearch value={query} onChange={v => { setQuery(v); setPage(1); }} placeholder="ابحث بالموضوع أو العضو" />
        <CustomDropdown<MeetingFilter> value={filter} options={FILTERS} onChange={f => { setFilter(f); setPage(1); }} />
        {c.can('add') && <button type="button" className="btn-primary" onClick={() => c.openForm()}><Plus size={18} />اجتماع جديد</button>}
      </div>

      {state ?? (
        <div className="table-pagination-wrapper">
          <ItemsPerPageSelector itemsPerPage={perPage} onItemsPerPageChange={setPerPage} onPageChange={setPage} />
          <div className="users-table-container">
            <table className="custom-table tk-table">
              <thead>
                <tr>
                  <th>موضوع الاجتماع</th>
                  <th>التاريخ</th>
                  <th>الوقت</th>
                  <th>الأعضاء</th>
                </tr>
              </thead>
              <tbody>
                {visible.slice((current - 1) * perPage, current * perPage).map(m => (
                  <tr key={m.id} className={`tk-row ${look(m)}`} {...rowOf(m)}>
                    <td data-label="موضوع الاجتماع" className="mt-topic">{topicOf(m)}</td>
                    <td data-label="التاريخ"><span className="mt-day">{dayText(m)}<Badge m={m} now={c.now} /></span></td>
                    <td data-label="الوقت"><b><bdi>{m.time}</bdi></b></td>
                    <td data-label="الأعضاء"><Faces members={m.members} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination totalItems={visible.length} itemsPerPage={perPage} currentPage={current} onPageChange={setPage} onItemsPerPageChange={setPerPage} />
        </div>
      )}
      {overlays}
    </div>
  );
};
