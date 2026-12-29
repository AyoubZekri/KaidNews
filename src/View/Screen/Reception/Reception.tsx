import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Archive, ConciergeBell, ChevronDown, ListFilter, Plus, UserPlus, UserRound, Send, Pencil, Save, Check, X, MessageSquareText, Loader2, Hourglass, Clock, RotateCw } from 'lucide-react';

import { useAuth } from '../../../core/context/AuthContext';
import client from '../../../core/api/client';
import { useCan } from '../../../core/functions/useCan';
import { playReceptionSound } from '../../../core/functions/alertSound';
import { showAlert } from '../../shared/appDialog';
import defaultAvatar from '../../../assets/AVETER.png';
import { fileUrl } from '../../../LinkApi';
import { NO_ANSWER_MS, STATUS_META, clockText, dayText, sinceText, useReceptionVersion, type Visit, type VisitPerson, type VisitStatus } from './receptionModel';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { MobileSelect } from '../../Mobile/widgets/MobileSelect';
import { SidePanel } from '../../shared/SidePanel';
import { MembersPicker } from '../../shared/MembersPicker';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { useBackCloses } from '../../Mobile/widgets/useBackCloses';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import { StateIcon } from '../../widget/StateIcon';
import { Pagination } from '../../widget/Pagination';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import '../UsersManagement/Users/Users.css';
import './Reception.css';

/** Visits a page (the computer), or shown at a time before «عرض المزيد» (the phone), as the tasks' */
const PAGE = 10;

const Avatar: React.FC<{ p?: VisitPerson | null; size?: number }> = ({ p, size = 34 }) => (
  <img className="rc-avatar" style={{ width: size, height: size }} src={p?.photo ? fileUrl(p.photo) : defaultAvatar} alt=""
    onError={e => { e.currentTarget.src = defaultAvatar; }} />
);

/**
 * «الاستقبال» (the desk): a visitor's name, where they come from and why, and the member asked for — the member is
 * told at once (a notification, and a window over their pages) and answers with one tap. Today's visitors below, live:
 * each answer shows as it comes (with a sound); no answer after three minutes: tell them again, or ask someone else.
 * Without the permission: «زياراتي», only the visitors who came for me today, answered from here too.
 */
export const Reception: React.FC = () => {
  const can = useCan();
  const register = can('reception', 'register');
  // The desk (its permission), or only my own visitors
  const desk = register || can('reception');
  const { user } = useAuth();
  const me = Number(user?.id) || 0;
  const [visits, setVisits] = useState<Visit[] | null>(null);
  const [members, setMembers] = useState<VisitPerson[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [reason, setReason] = useState('');
  const [memberId, setMemberId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  // The visit being edited (its name, why, the member asked); null: a new one
  const [editing, setEditing] = useState<Visit | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const known = useRef<Map<number, string>>(new Map());
  const isMobile = useIsMobile();
  // Never a visitor for myself: I am not in the list (unless the visit edited is already mine)
  const askable = members.filter(m => Number(m.id) !== me || editing?.member?.id === m.id);
  const formOpen = adding || !!editing;
  const closeForm = () => { setAdding(false); setEditing(null); setName(''); setReason(''); setMemberId(null); };
  // Phones: the back button closes the dialog
  useBackCloses(closeForm, !(isMobile && formOpen));
  // Edit and delete as the tasks': hold a visit to select it, then tap the others; the bar at the bottom
  const select = useTaskSelection(register);
  // The filter by answer (as the other pages): '' = all
  const [status, setStatus] = useState<VisitStatus | ''>('');
  // The pages (computer) and how many old ones are shown (phone)
  const [todayPage, setTodayPage] = useState(1);
  const [archivePage, setArchivePage] = useState(1);
  const [archiveCount, setArchiveCount] = useState(PAGE);

  const load = useCallback(async () => {
    try {
      const list = (await client.get('/reception')).data?.data as Visit[];
      // An answer came (it was waiting): a sound
      const answered = desk && list.some(v => v.status !== 'pending' && known.current.get(v.id) === 'pending');
      known.current = new Map(list.map(v => [v.id, v.status]));
      if (answered) playReceptionSound();
      setVisits(list);
    } catch {
      setVisits(v => v ?? []);
    }
  }, [desk]);
  useReceptionVersion(desk ? 'desk=1' : me ? `user=${me}` : null, load);

  useEffect(() => {
    if (register) client.get('/reception/members').then(r => setMembers(r.data?.data || [])).catch(() => undefined);
    const tick = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(tick);
  }, [register]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name.trim() || !memberId || sending) return;
    setSending(true);
    try {
      const body = { visitor_name: name.trim(), reason: reason.trim() || null, member_id: memberId };
      if (editing) {
        await client.post('/reception/update', { id: editing.id, ...body });
        await load();
      } else {
        const v = (await client.post('/reception/create', body)).data?.data as Visit;
        known.current.set(v.id, 'pending');
        setVisits(list => [v, ...(list || [])]);
      }
      closeForm();
    } catch (err) {
      showAlert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || (editing ? 'تعذر حفظ التعديل، حاول مجدداً' : 'تعذر إرسال الزائر، حاول مجدداً'));
    } finally {
      setSending(false);
    }
  };

  const act = async (v: Visit, run: () => Promise<unknown>) => {
    setBusy(v.id);
    try { await run(); await load(); } catch (err) {
      showAlert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'تعذر تنفيذ العملية');
    } finally { setBusy(null); }
  };
  // A visitor for me: answered from the list too
  const answer = (v: Visit, status: VisitStatus) => act(v, () => client.post('/reception/answer', { id: v.id, status }));
  const shown = visits && (status ? visits.filter(v => v.status === status) : visits);
  const options = [{ value: 'all', label: 'الكل', n: visits?.length ?? 0 }, ...(Object.keys(STATUS_META) as VisitStatus[]).map(k => ({ value: k, label: STATUS_META[k].label, n: (visits || []).filter(v => v.status === k).length }))];
  const pick = (v: string) => { setStatus(v === 'all' ? '' : v as VisitStatus); setTodayPage(1); setArchivePage(1); setArchiveCount(PAGE); };
  const filter = isMobile
    ? (
      <div className="tk-mfilters rc-filter">
        <MobileSelect label="الحالة" icon={ListFilter} value={status || 'all'} options={options.map(o => ({ value: o.value, label: o.label, hint: String(o.n) }))} onChange={pick}
          renderTrigger={open => (
            <button type="button" className={`tk-filter-btn ${status ? 'active' : ''}`} onClick={open}>
              <ListFilter size={15} />
              <span><small>الحالة</small><strong>{status ? STATUS_META[status].label : 'الكل'}</strong></span>
              <ChevronDown size={15} />
            </button>
          )}
        />
      </div>
    )
    : (
      <div className="tk-actions-row rc-filter">
        <CustomDropdown options={options.map(o => ({ value: o.value, label: `${o.label} (${o.n})` }))} value={status || 'all'} onChange={pick} />
        {register && <button type="button" className="btn-primary" onClick={() => setAdding(true)}><Plus size={18} />زائر جديد</button>}
      </div>
    );
  const remind = (v: Visit) => act(v, () => client.post('/reception/remind', { id: v.id }));
  const edit = (id: number) => {
    const v = visits?.find(x => x.id === id);
    if (!v) return;
    setEditing(v); setName(v.visitor_name); setReason(v.reason || ''); setMemberId(v.member?.id ?? null);
  };
  const removeMany = async (ids: number[]) => {
    try {
      await Promise.all(ids.map(id => client.post('/reception/delete', { id })));
    } catch {
      showAlert('تعذر حذف بعض الزيارات');
    }
    await load();
  };

  // Today's visitors on top, the days before under «الأرشيف»
  const dayStart = new Date(now).setHours(0, 0, 0, 0);
  const today = (shown || []).filter(v => (v.created_at || 0) >= dayStart);
  const archive = (shown || []).filter(v => (v.created_at || 0) < dayStart);
  // What is shown of each: a page (computer), today all and the archive ten by ten (phone)
  const pageOf = (list: Visit[], page: number) => list.slice((page - 1) * PAGE, page * PAGE);
  const todayShown = isMobile ? today : pageOf(today, Math.min(todayPage, Math.max(1, Math.ceil(today.length / PAGE))));
  const archiveShown = isMobile ? archive.slice(0, archiveCount) : pageOf(archive, Math.min(archivePage, Math.max(1, Math.ceil(archive.length / PAGE))));

  const lateOf = (v: Visit, archived: boolean) =>
    !archived && v.status === 'pending' && !!v.created_at && now - (v.reminded_at || v.created_at) > NO_ANSWER_MS;
  const timeOf = (v: Visit, archived: boolean) => archived
    ? `${dayText(v.created_at)} · ${clockText(v.created_at)}`
    : v.status === 'pending' ? `${clockText(v.created_at)} · ${sinceText(v.created_at, now)}` : clockText(v.created_at);
  const statusChip = (v: Visit, archived: boolean) => {
    const late = lateOf(v, archived);
    return (
      <span className={`rc-status tone-${STATUS_META[v.status].tone}`}>
        {v.status === 'pending' && !archived && <span className="rc-pulse" />}{late ? 'لم يرد بعد' : STATUS_META[v.status].label}
      </span>
    );
  };
  // Reception: one tap (a click) selects a visit, another adds or removes — the bar under edits, sends again, deletes
  const tappable = (v: Visit) => register
    || (v.member?.id === me && (v.status === 'wait' || v.status === 'pending') && (v.created_at || 0) >= new Date(now).setHours(0, 0, 0, 0));
  const rowProps = (v: Visit) => (tappable(v) ? {
    onClick: () => select.set(ids => {
      const next = new Set(ids);
      if (next.has(v.id)) next.delete(v.id); else next.add(v.id);
      return next;
    }),
  } : {});

  /** The phone: one card a visit */
  const card = (v: Visit, archived: boolean) => {
    const picked = select.picked(v);
    return (
      <article key={v.id} className={`rc-visit ${lateOf(v, archived) ? 'late' : ''} ${archived ? 'old' : ''} ${select.enabled ? 'tsk-selectable' : ''} ${picked ? 'tsk-picked' : ''}`} {...rowProps(v)}>
        <div className="rc-visit-top">
          {statusChip(v, archived)}
          <time>{timeOf(v, archived)}</time>
        </div>
        <div className="rc-visit-who">
          <b>{v.visitor_name}</b>
          {v.reason && <small>{v.reason}</small>}
        </div>
        <div className="rc-visit-to">
          <Avatar p={v.member} size={28} />
          <span><b>{v.member?.name || '—'}</b>{v.member?.position && <small>{v.member.position}</small>}</span>
        </div>
        {v.reply && <p className="rc-reply"><MessageSquareText size={14} />{v.reply}</p>}
      </article>
    );
  };

  /** The computer: a table, as the tasks' — the visitor, the member, when, its state (edit and delete: hold a row) */
  const STATUS_ICON = { pending: Clock, enter: Check, wait: Hourglass, refuse: X } as const;
  const badge = (v: Visit, archived: boolean) => {
    const late = lateOf(v, archived);
    const Icon = STATUS_ICON[v.status];
    return <span className={`tk-badge tone-${late ? 'orange' : STATUS_META[v.status].tone}`}><Icon size={13} />{late ? 'لم يرد بعد' : STATUS_META[v.status].label}</span>;
  };
  const table = (list: Visit[], archived: boolean) => (
    <div className="members-table-wrapper">
      <table className="custom-table tk-table rc-table">
        <thead>
          <tr>
            <th>الزائر</th>
            <th>العضو المطلوب</th>
            <th>الوقت</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          {list.map(v => {
            const picked = select.picked(v);
            return (
              <tr key={v.id} className={`tk-row ${archived ? 'done' : ''} ${select.enabled ? 'tsk-selectable' : ''} ${picked ? 'tsk-picked' : ''}`} {...rowProps(v)}>
                <td data-label="الزائر" className="tk-title-cell">
                  <strong>{picked && <span className="tsk-pick" aria-label="محددة"><Check size={12} strokeWidth={3} /></span>}{v.visitor_name}</strong>
                  {(v.reason || v.reply) && <small>{[v.reason, v.reply && `«${v.reply}»`].filter(Boolean).join(' · ')}</small>}
                </td>
                <td data-label="العضو المطلوب"><span className="rc-member-name">{v.member?.name || '—'}</span></td>
                <td data-label="الوقت"><span className="tk-due">{timeOf(v, archived)}</span></td>
                <td data-label="الحالة">
                  {badge(v, archived)}
                  {!archived && (v.status === 'pending' || v.status === 'wait') && v.member?.id === me && (
                    <span className="rc-inline-ans" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
                      <button type="button" className="rc-ans" disabled={busy === v.id} onClick={() => answer(v, 'enter')}><Check size={14} />يدخل</button>
                      <button type="button" className="rc-ans" disabled={busy === v.id} onClick={() => answer(v, 'refuse')}><X size={14} />لا يدخل</button>
                      {v.status === 'pending' && <button type="button" className="rc-ans" disabled={busy === v.id} onClick={() => answer(v, 'wait')}><Hourglass size={14} />ينتظر</button>}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
  const list = (vs: Visit[], archived: boolean) => isMobile
    ? <div className="rc-cards">{vs.map(v => card(v, archived))}</div>
    : table(vs, archived);

  return (
    <div className="tk-scope rc-page" dir="rtl">
      {filter}
      {visits === null ? (
        <p className="rc-empty"><Loader2 size={18} className="rc-spin" /></p>
      ) : (
        <div className="tsk-sections">
          <section className="tsk-sec">
            <h3 className="tsk-sec-head">
              <span className="tsk-sec-icon"><ConciergeBell size={16} /></span>اليوم<b>{today.length}</b>
            </h3>
            {today.length ? (
              <div className="table-pagination-wrapper">
                {list(todayShown, false)}
                {!isMobile && today.length > PAGE && (
                  <Pagination totalItems={today.length} itemsPerPage={PAGE} currentPage={todayPage} onPageChange={setTodayPage} onItemsPerPageChange={() => undefined} />
                )}
              </div>
            ) : <StateIcon />}
          </section>
          {archive.length > 0 && (
            <section className="tsk-sec archive">
              <h3 className="tsk-sec-head">
                <span className="tsk-sec-icon"><Archive size={16} /></span>الأرشيف<b>{archive.length}</b>
              </h3>
              <div className="table-pagination-wrapper">
                {list(archiveShown, true)}
                {!isMobile && archive.length > PAGE && (
                  <Pagination totalItems={archive.length} itemsPerPage={PAGE} currentPage={archivePage} onPageChange={setArchivePage} onItemsPerPageChange={() => undefined} />
                )}
                {isMobile && archive.length > archiveShown.length && (
                  <button type="button" className="tk-more" onClick={() => setArchiveCount(n => n + PAGE)}>عرض المزيد ({archive.length - archiveShown.length})</button>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {formOpen && (
        // A dialog on the phone too (not a full page): a new visitor, or editing one (another member: asked again)
        <SidePanel
          mobile={false}
          icon={editing ? Pencil : UserPlus}
          title={editing ? 'تعديل الزيارة' : 'زائر جديد'}
          className="rc-dialog"
          size="sm"
          onClose={closeForm}
          footer={(
            <>
              <button type="button" className="btn-cancel tk-dlg-btn" onClick={closeForm}>إلغاء</button>
              <button type="button" className="tk-btn primary tk-dlg-btn" onClick={() => send()} disabled={!name.trim() || !memberId || sending}>
                {sending ? <Loader2 size={17} className="rc-spin" /> : editing ? <Save size={17} /> : <Send size={17} />}{editing ? 'حفظ' : 'إعلام العضو'}
              </button>
            </>
          )}
        >
          <form className="rc-form" onSubmit={send}>
            <input className="rc-input" value={name} onChange={e => setName(e.target.value)} placeholder="اسم الزائر" maxLength={120} autoFocus={!isMobile} />
            <input className="rc-input" value={reason} onChange={e => setReason(e.target.value)} placeholder="سبب الزيارة (اختياري)" maxLength={200} />
            <MembersPicker single label="" icon={UserRound} value={memberId ? [String(memberId)] : []} users={askable} onChange={ids => setMemberId(ids[0] ? Number(ids[0]) : null)} placeholder="العضو المطلوب" />
          </form>
        </SidePanel>
      )}

      {register && isMobile && (
        <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setAdding(true)} aria-label="زائر جديد"><Plus size={22} strokeWidth={2.5} /></button>
      )}

      <TaskSelectionBar s={select} tasks={[...todayShown, ...archiveShown]} mobile={isMobile} onDelete={register ? removeMany : undefined} onEdit={register ? edit : undefined} of="visits"
        extra={ids => {
          // Waiting (no answer yet, or told to wait), today
          const live = (shown || []).filter(v => ids.includes(v.id) && (v.status === 'wait' || v.status === 'pending') && (v.created_at || 0) >= dayStart);
          if (!live.length || live.length !== ids.length) return [];
          const out = [];
          // Mine: let in, or not
          if (live.every(v => v.member?.id === me)) {
            out.push({ key: 'enter', label: 'يدخل', icon: Check, tone: 'yes', onClick: () => live.forEach(v => answer(v, 'enter')) });
            out.push({ key: 'refuse', label: 'لا يدخل', icon: X, tone: 'no', onClick: () => live.forEach(v => answer(v, 'refuse')) });
            if (live.every(v => v.status === 'pending')) out.push({ key: 'wait', label: 'ينتظر', icon: Hourglass, onClick: () => live.forEach(v => answer(v, 'wait')) });
          }
          // The desk: sent to the member again
          if (register) out.push({ key: 'again', label: live.some(v => v.status === 'wait') ? 'إعادة الإرسال' : 'إعادة التذكير', icon: RotateCw, onClick: () => live.forEach(remind) });
          return out;
        }} />
    </div>
  );
};
