import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Search, X, Pencil, ChevronDown, Filter, Check, ClipboardList, ArrowRight, Paperclip, CalendarOff, UserX } from 'lucide-react';
import type { PickUser } from '../../shared/FormBits';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { useCan } from '../../../core/functions/useCan';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { editableNow } from '../../../core/functions/editWindow';
import { Pagination } from '../../widget/Pagination';
import { ItemsPerPageSelector } from '../../widget/ItemsPerPageSelector';
import { StateIcon } from '../../widget/StateIcon';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { MobileSelect } from '../../Mobile/widgets/MobileSelect';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import { openDocument } from '../../widget/openDocument';
import { fileUrl } from '../../../LinkApi';
import defaultAvatar from '../../../assets/AVETER.png';
import { AbsenceDialog, AbsenceRecordDialog } from './AbsenceDialog';
import { daysCount, fail, periodText, stateLabel, STATUSES, today, type Absence, type AbsenceStatus } from './absenceModel';
import { DateInput } from '../../shared/DateInput';
import '../Equipment/Equipment.css';
import '../Equipment/EquipmentOperations.css';
import '../../Mobile/MobileEquipment/MobileEquipment.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../../Mobile/MobileTasks/MobileTasks.css';
import '../TransportCoffee/TransportCoffee.css';
import '../Feedback/Feedback.css';
import './Absences.css';

// The requests' states (the recorded ones are in «سجل الغياب»)
const FILTERS: { value: '' | AbsenceStatus; label: string }[] = [{ value: '', label: 'الكل' }, ...STATUSES.filter(s => s.value !== 'unjustified').map(s => ({ value: s.value, label: s.label }))];

/**
 * «الغيابات»: «طلب غياب» in a few taps; one's own requests, and with «approve» everyone's (waiting ones first), a
 * dropdown by state. A long press chooses several: accept or refuse them at once (a refusal says why), one's own
 * changed while waiting, a proof added any time, delete.
 */
export const Absences: React.FC = () => {
  const can = useCan();
  const mobile = useIsMobile();
  const canApprove = can('absences', 'approve');
  const canDelete = can('absences', 'delete');
  // «تسجيل غياب»: with «add», or with «approve» (who answers the requests)
  const canRecord = can('absences', 'add') || canApprove;

  const [items, setItems] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'' | AbsenceStatus>('');
  // The page: the requests; «سجل الغياب»: the absences recorded on a chosen day
  const [view, setView] = useState<'requests' | 'log'>('requests');
  const [logDay, setLogDay] = useState(today());
  // «سجل الغياب»: only the ones whose proof was sent and not answered yet
  const [waitingProof, setWaitingProof] = useState(false);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Absence | null>(null);
  // «تسجيل غياب» (with «add»): who it can be recorded for
  const [recording, setRecording] = useState(false);
  const [members, setMembers] = useState<PickUser[]>([]);
  // «القائد» asks for no absence (the server says)
  const [canRequest, setCanRequest] = useState(false);
  // The one whose proof is being added (the file picker's)
  const attachFor = useRef<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const select = useTaskSelection(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const load = useCallback(async () => {
    try {
      const res = await client.get('/absences');
      setItems(res.data.data || []);
      setMembers(res.data.members || []);
      setCanRequest(res.data.can_request !== false);
    } catch (e) {
      fail(e, 'تعذر تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first load
  useEffect(() => { load(); }, [load]);

  // Saved elsewhere (a new request, an answer): the server's change number moved, the list reloads
  useEffect(() => {
    let version: string | null = null;
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const v = String((await client.get('/alerts/version')).data?.version ?? '');
        if (version !== null && v !== version) load();
        version = v;
      } catch { /* next tick */ }
    };
    look();
    const timer = window.setInterval(look, 5000);
    window.addEventListener(DATA_CHANGED, look);
    return () => { window.clearInterval(timer); window.removeEventListener(DATA_CHANGED, look); };
  }, [load]);

  const q = query.trim().toLowerCase();
  const searched = items.filter(a => !q || (a.user?.name || '').toLowerCase().includes(q) || a.reason.toLowerCase().includes(q));
  // Waiting ones first, then the newest
  const order = (l: Absence[]) => [...l].sort((x, y) => Number(y.status === 'pending') - Number(x.status === 'pending'));
  const requests = searched.filter(a => !a.recorded);
  // «سجل الغياب»: the recorded ones covering that day
  const dayLog = searched.filter(a => a.recorded && a.start_date <= logDay && a.end_date >= logDay);
  const proofWaits = (a: Absence) => !!a.attachment && a.status === 'unjustified' && !a.decided_at;
  const waitingCount = dayLog.filter(proofWaits).length;
  const logList = waitingProof ? dayLog.filter(proofWaits) : dayLog;
  const list = view === 'log' ? logList : order(filter ? requests.filter(a => a.status === filter) : requests);
  const count = (s: '' | AbsenceStatus) => (s ? requests.filter(a => a.status === s).length : requests.length);
  const openLog = () => { select.clear(); setView('log'); setCurrentPage(1); };
  const openRequests = () => { select.clear(); setView('requests'); setCurrentPage(1); };
  const paged = list.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const choose = (s: '' | AbsenceStatus) => { setFilter(s); setCurrentPage(1); };
  const search = (v: string) => { setQuery(v); setCurrentPage(1); };

  // Edited (one's own, waiting) and deleted (one's own waiting, or with «delete»): only in the ten minutes after it was sent
  const deletable = (a: Absence) => (canDelete || (a.mine && a.status === 'pending') || !!a.recorded_by_me) && editableNow(a);
  const editable = (a: Absence) => a.mine && a.status === 'pending' && editableNow(a);

  const decide = async (ids: number[], status: AbsenceStatus) => {
    try {
      await client.post('/absences/decide', { ids, status });
      showSnackbar('تم', status === 'approved' ? 'تم القبول' : status === 'rejected' ? 'تم الرفض' : 'تم الحفظ', '#10b981');
      load();
    } catch (e) {
      fail(e, 'تعذر الحفظ');
    }
  };

  const removeMany = async (ids: number[]) => {
    try {
      await client.post('/absences/delete', { ids });
      setItems(l => l.filter(a => !ids.includes(a.id)));
    } catch (e) {
      fail(e, 'تعذر الحذف');
    }
  };

  const pickProof = (id: number) => { attachFor.current = id; fileInput.current?.click(); };
  const attach = async (file: File | undefined) => {
    const id = attachFor.current;
    if (!file || !id) return;
    try {
      const form = new FormData();
      form.append('id', String(id));
      form.append('attachment', file);
      await client.post('/absences/attach', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      showSnackbar('تم', 'تمت إضافة المبرر', '#10b981');
      load();
    } catch (e) {
      fail(e, 'تعذر الإرفاق');
    }
  };

  const pickBar = (
    <TaskSelectionBar
      s={select}
      tasks={list.map(a => ({ ...a, editable_until: deletable(a) ? null : 0 }))}
      mobile={mobile}
      of="absences"
      onDelete={canDelete || list.some(a => a.mine || a.recorded_by_me) ? removeMany : undefined}
      iconsOnly
      extra={ids => {
        const chosen = items.filter(a => ids.includes(a.id));
        const one = chosen.length === 1 ? chosen[0] : null;
        return [
          // A recorded one: «تبرير» (once its proof is seen) or back to «غير مبرر»; a request: «قبول» or «رفض»
          ...(canApprove && chosen.some(a => a.status !== 'approved') ? [{ key: 'ok', label: chosen.every(a => a.recorded) ? 'تبرير' : 'قبول', icon: Check, tone: 'abs-ok', onClick: () => decide(ids, 'approved') }] : []),
          ...(canApprove && chosen.some(a => !a.recorded && a.status !== 'rejected') ? [{ key: 'no', label: 'رفض', icon: X, tone: 'abs-no', onClick: () => decide(chosen.filter(a => !a.recorded).map(a => a.id), 'rejected') }] : []),
          ...(canApprove && chosen.some(a => a.recorded && a.status === 'approved') ? [{ key: 'un', label: 'غير مبرر', icon: UserX, tone: 'abs-no', onClick: () => decide(chosen.filter(a => a.recorded).map(a => a.id), 'unjustified') }] : []),
          ...(one && editable(one) ? [{ key: 'edit', label: 'تعديل', icon: Pencil, onClick: () => setEditing(one) }] : []),
          ...(one && one.mine ? [{ key: 'proof', label: one.attachment ? 'تغيير المبرر' : 'إرفاق مبرر', icon: Paperclip, onClick: () => pickProof(one.id) }] : []),
        ];
      }}
    />
  );
  const pressProps = (a: Absence) => select.rowProps(a, () => {});

  const filterBar = mobile ? (
    <div className="tk-mfilters">
      <MobileSelect
        label="الحالة"
        icon={Filter}
        value={filter || 'all'}
        options={FILTERS.map(f => ({ value: f.value || 'all', label: f.label, hint: String(count(f.value)) }))}
        onChange={v => choose(v === 'all' ? '' : (v as AbsenceStatus))}
        renderTrigger={open => (
          <button type="button" className={`tk-filter-btn ${filter ? 'active' : ''}`} onClick={open}>
            <Filter size={15} />
            <span><small>الحالة</small><strong>{FILTERS.find(f => f.value === filter)?.label}</strong></span>
            <ChevronDown size={15} />
          </button>
        )}
      />
    </div>
  ) : (
    <CustomDropdown
      options={FILTERS.map(f => ({ value: f.value || 'all', label: `${f.value ? f.label : 'الحالة: الكل'} (${count(f.value)})` }))}
      value={filter || 'all'}
      onChange={v => choose(v === 'all' ? '' : (v as AbsenceStatus))}
    />
  );

  // «سجل الغياب»'s filter: the proofs sent and not answered
  const proofFilter = (
    <button type="button" className={`abs-proof-filter ${waitingProof ? 'on' : ''}`} onClick={() => { setWaitingProof(v => !v); setCurrentPage(1); }} aria-pressed={waitingProof}>
      <Paperclip size={16} /> مبرر بانتظار الرد <b>{waitingCount}</b>
    </button>
  );

  const reasonCell = (a: Absence) => <span className="abs-reason-text" title={a.reason}>{a.reason}</span>;
  const stateCell = (a: Absence) => (
    <span className="abs-state-cell">
      <span className={`abs-state ${a.status}`}>{stateLabel(a)}</span>
      {a.recorded && <small className="abs-by">سجّله {a.recorded_by ?? '—'}</small>}
    </span>
  );
  // The proof: opened in the app's viewer; one's own without it: «إرفاق»
  const proofCell = (a: Absence) => (a.attachment
    ? <button type="button" className="abs-proof" onPointerDown={e => { if (!select.active) e.stopPropagation(); }} onClick={e => { if (select.active) return; e.stopPropagation(); openDocument(a.attachment, `مبرر ${a.user?.name ?? ''}`.trim()); }}><Paperclip size={14} /> عرض</button>
    : a.mine
      ? <button type="button" className="abs-proof add" onPointerDown={e => { if (!select.active) e.stopPropagation(); }} onClick={e => { if (select.active) return; e.stopPropagation(); pickProof(a.id); }}><Plus size={14} /> إرفاق</button>
      : <span className="abs-muted">—</span>);
  // The member's photo (its link built as the other pages do), else the default one
  // Kept when the row is chosen (the row itself shows it)
  const avatar = (a: Absence, size: number) => (
    <img className="abs-avatar" style={{ width: size, height: size }} src={a.user?.photo ? fileUrl(a.user.photo) : defaultAvatar} alt="" loading="lazy" onError={e => { e.currentTarget.src = defaultAvatar; }} />
  );

  const dialogs = (
    <>
      <input ref={fileInput} type="file" hidden accept="image/*,application/pdf" onChange={e => { attach(e.target.files?.[0]); e.target.value = ''; }} />
      {(adding || editing) && <AbsenceDialog key={editing?.id ?? 'new'} editing={editing} onClose={() => { setAdding(false); setEditing(null); }} onChanged={load} />}
      {recording && <AbsenceRecordDialog day={view === 'log' ? logDay : today()} members={members} absences={items} onClose={() => setRecording(false)} onChanged={load} />}
    </>
  );

  if (mobile) {
    return (
      <div className="tk-mpage tk-scope meq-page tc-page abs-page">
        <MobileAppBar title="الغيابات" onBack={view === 'log' ? openRequests : undefined} />
        <div className="tk-toolbar tsk-sticky-m">
          <label className="tk-search">
            <Search size={17} />
            <input type="search" value={query} onChange={e => search(e.target.value)} placeholder="ابحث بالاسم أو السبب..." />
            {query && <button type="button" onClick={() => search('')} aria-label="مسح البحث"><X size={15} /></button>}
          </label>
          {view === 'requests' ? (
            <div className="abs-mbar">
              {filterBar}
              <button type="button" className="abs-log-btn" onClick={openLog}><ClipboardList size={17} /> سجل الغياب</button>
            </div>
          ) : (
            <div className="abs-mbar log">
              {proofFilter}
              <span className="abs-log-day"><DateInput type="date" value={logDay} onChange={e => setLogDay(e.target.value || today())} /></span>
            </div>
          )}
        </div>

        {loading && !items.length ? <MobileLoader text="جاري التحميل..." /> : list.length === 0 ? <StateIcon /> : (
          <div className="meq-list">
            {list.map(a => (
              <article key={a.id} className={`meq-op tc-op-row abs-row ${a.status} ${select.picked(a) ? 'picked tsk-picked' : ''}`} {...pressProps(a)}>
                <div className="meq-op-top">
                  {avatar(a, 42)}
                  <span className="meq-op-text">
                    <strong>{a.user?.name ?? '—'}</strong>
                    <small>{daysCount(a.days)} · {periodText(a)}</small>
                  </span>
                  <span className="tc-op-side">{stateCell(a)}</span>
                </div>
                <div className="abs-row-foot">
                  <span className="abs-note">{a.reason}</span>
                  {(a.attachment || a.mine) && proofCell(a)}
                </div>
              </article>
            ))}
          </div>
        )}

        {view === 'log' ? canRecord && (
          <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setRecording(true)} aria-label="تسجيل غياب" title="تسجيل غياب">
            <UserX size={22} strokeWidth={2.5} />
          </button>
        ) : canRequest && (
          <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setAdding(true)} aria-label="طلب غياب" title="طلب غياب">
            <Plus size={22} strokeWidth={2.5} />
          </button>
        )}
        {dialogs}
        {pickBar}
      </div>
    );
  }

  return (
    <div className="tk-page tk-scope equipment-page-wrapper tc-page abs-page">
      <div className="tk-actions-row tsk-sticky">
        <TopbarSearch value={query} onChange={search} placeholder="ابحث بالاسم أو السبب..." />
        {view === 'requests' ? (
          <>
            {filterBar}
            <button type="button" className="abs-log-btn" onClick={openLog}><ClipboardList size={18} /> سجل الغياب</button>
            {canRequest && <button type="button" className="btn-primary" onClick={() => setAdding(true)}><Plus size={18} />طلب غياب</button>}
          </>
        ) : (
          // One group from the right: back, «تسجيل غياب», the waiting proofs, the day
          <div className="abs-log-bar">
            <button type="button" className="abs-back" onClick={openRequests} aria-label="رجوع" title="رجوع"><ArrowRight size={20} /></button>
            {canRecord && <button type="button" className="btn-primary" onClick={() => setRecording(true)}><UserX size={18} />تسجيل غياب</button>}
            {proofFilter}
            <span className="abs-log-day"><DateInput type="date" value={logDay} onChange={e => setLogDay(e.target.value || today())} /></span>
          </div>
        )}
      </div>

      <div className="table-pagination-wrapper">
        <ItemsPerPageSelector itemsPerPage={itemsPerPage} onItemsPerPageChange={setItemsPerPage} onPageChange={setCurrentPage} />
        <div className="users-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>العضو</th>
                <th>السبب</th>
                <th>المدة</th>
                <th>الحالة</th>
                <th>المبرر</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '48px 0' }}>
                    <div className="loading-container">
                      <div className="premium-loader">
                        <div className="loader-ring"></div>
                        <div className="loader-ring"></div>
                        <div className="loader-ring"></div>
                        <CalendarOff size={24} className="loader-icon" />
                      </div>
                      <p>جاري التحميل...</p>
                    </div>
                  </td>
                </tr>
              ) : paged.map(a => (
                <tr key={a.id} className={`tc-op-row abs-row ${a.status} ${select.picked(a) ? 'tc-row-picked tsk-picked' : ''}`} {...pressProps(a)}>
                  <td data-label="العضو">
                    <div className="abs-who">
                      {avatar(a, 36)}
                      <span>
                        <strong>{a.user?.name ?? '—'}</strong>
                        {a.user?.position && <small>{a.user.position}</small>}
                      </span>
                    </div>
                  </td>
                  <td data-label="السبب">{reasonCell(a)}</td>
                  <td data-label="المدة">
                    <span className="abs-period"><b>{daysCount(a.days)}</b><small>{periodText(a)}</small></span>
                  </td>
                  <td data-label="الحالة">{stateCell(a)}</td>
                  <td data-label="المبرر">{proofCell(a)}</td>
                </tr>
              ))}
              {!loading && paged.length === 0 && (
                <tr><td colSpan={5}><StateIcon /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        {!loading && list.length > 0 && (
          <Pagination totalItems={list.length} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} onItemsPerPageChange={setItemsPerPage} />
        )}
      </div>
      {dialogs}
      {pickBar}
    </div>
  );
};
