import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, X, Pencil, Megaphone, ChevronDown, Filter, CheckCircle2, CalendarClock, FileText, Newspaper, Tv, HandCoins, Send } from 'lucide-react';
import { shareFiles } from '../../../core/functions/shareFiles';
import { ShareAppsMenu, type ShareApp } from '../Tasks/parts/TaskShare';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { useCan } from '../../../core/functions/useCan';
import { useIsMobile } from '../../../core/functions/useIsMobile';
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
import { AdDialog, AdTypePicker } from './AdDialog';
import { AdPayDialog } from './AdPayDialog';
import { AdMore, AdView } from './AdMore';
import { openDocument } from '../../widget/openDocument';
import { withFile, dayText, ended, fail, fileName, isPdf, leftOf, money, TYPE_LABEL, TYPES, type Ad, type AdType, type FundLite } from './adsModel';
import '../Equipment/Equipment.css';
import '../Equipment/EquipmentOperations.css';
import '../../Mobile/MobileEquipment/MobileEquipment.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../../Mobile/MobileTasks/MobileTasks.css';
import '../TransportCoffee/TransportCoffee.css';
import './Ads.css';

const FILTERS: { value: '' | AdType; label: string }[] = [{ value: '', label: 'الكل' }, ...TYPES.map(t => ({ value: t.value, label: t.label }))];

/**
 * «الإشهارات», like the other pages: one table (rows on a phone) of the audiovisual and newspaper ones, a dropdown to
 * show one kind, «جديد» adds one; a tap opens one (on a phone it grows to all its details, another tap closes it; on a computer a window); a long press chooses some: pay on one, edit one, delete (ten minutes, a leader always).
 */
export const Ads: React.FC = () => {
  const can = useCan();
  const mobile = useIsMobile();
  const [items, setItems] = useState<Ad[]>([]);
  const [funds, setFunds] = useState<FundLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'' | AdType>('');
  const [query, setQuery] = useState('');
  // «جديد»: first its kind (picking), then its form (adding)
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState<AdType | null>(null);
  const [editing, setEditing] = useState<Ad | null>(null);
  // «دفع» (the bar's): a payment on it
  const [paying, setPaying] = useState<Ad | null>(null);
  // «إرسال» (the bar's): the pictures or files chosen, waiting for where to send them
  const [sending, setSending] = useState<Ad[] | null>(null);
  // «دفع»: with its own right, or the right to edit
  const canPay = can('ads', 'pay') || can('ads', 'edit');
  const select = useTaskSelection(canPay || can('ads', 'delete'));
  // The one opened by a tap (one at a time)
  const [openId, setOpenId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const load = useCallback(async () => {
    try {
      const res = await client.get('/ads');
      setItems(res.data.data || []);
      setFunds(res.data.funds || []);
    } catch (e) {
      fail(e, 'تعذر تحميل الإشهارات');
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first load
  useEffect(() => { load(); }, [load]);

  // Saved elsewhere: the server's change number moved, the list reloads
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
  const searched = items.filter(a => !q || [a.name, a.legal_rep, a.phone, a.email, a.address].some(v => (v || '').toLowerCase().includes(q)));
  const list = filter ? searched.filter(a => a.type === filter) : searched;
  const count = (t: '' | AdType) => (t ? searched.filter(a => a.type === t).length : searched.length);
  const paged = list.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const choose = (t: '' | AdType) => { setFilter(t); setCurrentPage(1); };
  const search = (v: string) => { setQuery(v); setCurrentPage(1); };

  const removeMany = async (ids: number[]) => {
    try {
      await client.post('/ads/delete', { ids });
      setItems(l => l.filter(a => !ids.includes(a.id)));
    } catch (e) {
      fail(e, 'تعذر الحذف');
    }
  };

  // «إرسال»: the pictures or files themselves (fetched through the API), handed to the phone's or browser's share
  const sendFiles = async (ads: Ad[], app: ShareApp) => {
    try {
      const files = await Promise.all(withFile(ads).map(async a => {
        const r = await client.get('/ads/file', { params: { id: a.id }, responseType: 'blob' });
        return { blob: r.data as Blob, name: `${a.name.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'ad'}_${a.id}.${fileName(a.image!).split('.').pop() || 'jpg'}` };
      }));
      await shareFiles(files, app, ads.length === 1 ? ads[0].name : undefined);
    } catch (e) {
      fail(e, 'تعذّر جلب الملف');
    }
  };
  const pickBar = (
    <TaskSelectionBar
      s={select}
      tasks={list}
      mobile={mobile}
      of="ads"
      onDelete={can('ads', 'delete') ? removeMany : undefined}
      iconsOnly
      extra={ids => {
        const one = ids.length === 1 ? items.find(a => a.id === ids[0]) : null;
        const files = withFile(items.filter(a => ids.includes(a.id)));
        const send = files.length ? [{ key: 'send', label: 'إرسال', icon: Send, onClick: () => setSending(files) }] : [];
        return one ? [
          ...send,
          ...(canPay && leftOf(one) > 0 ? [{ key: 'pay', label: 'دفع', icon: HandCoins, tone: 'tc-pay', onClick: () => setPaying(one) }] : []),
          ...(can('ads', 'edit') && editableNow(one) ? [{ key: 'edit', label: 'تعديل', icon: Pencil, onClick: () => setEditing(one) }] : []),
        ] : send;
      }}
    />
  );
  // A tap opens or closes it (while choosing: adds or removes it)
  const pressProps = (a: Ad) => select.rowProps(a, () => setOpenId(id => (id === a.id ? null : a.id)));
  const viewFile = (a: Ad) => openDocument(a.image, a.name, app => sendFiles([a], app));

  const filterBar = mobile ? (
    <div className="tk-mfilters">
      <MobileSelect
        label="النوع"
        icon={Filter}
        value={filter || 'all'}
        options={FILTERS.map(f => ({ value: f.value || 'all', label: f.label, hint: String(count(f.value)) }))}
        onChange={v => choose(v === 'all' ? '' : (v as AdType))}
        renderTrigger={open => (
          <button type="button" className={`tk-filter-btn ${filter ? 'active' : ''}`} onClick={open}>
            <Filter size={15} />
            <span><small>النوع</small><strong>{FILTERS.find(f => f.value === filter)?.label}</strong></span>
            <ChevronDown size={15} />
          </button>
        )}
      />
    </div>
  ) : (
    <CustomDropdown
      options={FILTERS.map(f => ({ value: f.value || 'all', label: `${f.label} (${count(f.value)})` }))}
      value={filter || 'all'}
      onChange={v => choose(v === 'all' ? '' : (v as AdType))}
    />
  );

  const typeIcon = (a: Ad) => TYPES.find(t => t.value === a.type)!.icon;
  const typeBadge = (a: Ad) => {
    const Icon = typeIcon(a);
    return <span className={`tc-badge ad-type ${a.type}`}><Icon size={14} /> {TYPE_LABEL[a.type]}</span>;
  };
  // Both kinds: what is left to pay, or «خالص» (paid with a long press: «دفع»)
  const payCell = (a: Ad) => (leftOf(a) > 0
    ? <span className="tc-paid-state owed">الباقي {money(leftOf(a))}</span>
    : <span className="tc-paid-state done">خالص</span>);
  // Audiovisual only: the contract's end (red once passed)
  const endCell = (a: Ad) => (a.type === 'audiovisual' && a.contract_end
    ? <span className={`tc-paid-state ${ended(a) ? 'over' : 'done'}`}><CalendarClock size={12} /> {ended(a) ? 'انتهى' : 'ينتهي'} {dayText(a.contract_end)}</span>
    : <span className="ad-none">—</span>);
  // Newspaper only: its picture (a PDF: its icon), opened in a new tab
  const thumb = (a: Ad, size: number) => {
    if (a.type !== 'newspaper') return null;
    const inner = a.image && !isPdf(a.image) ? <img src={a.image} alt="" loading="lazy" /> : a.image ? <FileText size={size / 2.2} /> : <Newspaper size={size / 2.2} />;
    // Tapped: shown in the app's viewer, with «إرسال» (WhatsApp, Messenger, Telegram, email)
    return a.image ? (
      <button
        type="button"
        className={`ad-thumb ${a.type}`}
        style={{ width: size, height: size }}
        title={fileName(a.image)}
        onPointerDown={e => { if (!select.active) e.stopPropagation(); }}
        onClick={e => { if (select.active) return; e.stopPropagation(); viewFile(a); }}
      >{inner}</button>
    ) : <span className={`ad-thumb ${a.type}`} style={{ width: size, height: size }}>{inner}</span>;
  };

  const dialog = (
    <>
      {picking && <AdTypePicker onClose={() => setPicking(false)} onPick={t => { setPicking(false); setAdding(t); }} />}
      {(adding || editing) && (
        <AdDialog key={editing?.id ?? `new-${adding}`} editing={editing} type={adding ?? undefined} funds={funds} onClose={() => { setAdding(null); setEditing(null); }} onChanged={load} />
      )}
      {sending && <ShareAppsMenu mobile={mobile} onClose={() => setSending(null)} onPick={app => { void sendFiles(sending, app); }} />}
      {paying && <AdPayDialog key={paying.id} ad={paying} funds={funds} onClose={() => setPaying(null)} onChanged={load} />}
    </>
  );
  const canAdd = can('ads', 'add');
  // The computer's: the one clicked, in a window
  const opened = mobile ? null : items.find(a => a.id === openId);

  if (mobile) {
    return (
      <div className="tk-mpage tk-scope meq-page tc-page ad-page">
        <MobileAppBar title="الإشهارات" />
        <div className="tk-toolbar tsk-sticky-m">
          <label className="tk-search">
            <Search size={17} />
            <input type="search" value={query} onChange={e => search(e.target.value)} placeholder="ابحث بالاسم، الهاتف..." />
            {query && <button type="button" onClick={() => search('')} aria-label="مسح البحث"><X size={15} /></button>}
          </label>
          {filterBar}
        </div>

        {loading && !items.length ? <MobileLoader text="جاري التحميل..." /> : list.length === 0 ? <StateIcon /> : (
          <div className="meq-list">
            {list.map(a => {
              const on = select.picked(a);
              return (
                <article key={a.id} className={`meq-op tc-op-row ad-c ${on ? 'picked tsk-picked' : ''} ${openId === a.id ? 'ad-open' : ''}`} aria-expanded={openId === a.id} {...pressProps(a)}>
                  <div className="ad-c-top">
                    {on ? <span className="meq-avatar tc-avatar"><CheckCircle2 size={18} /></span> : thumb(a, 46) ?? <span className="ad-thumb audiovisual" style={{ width: 46, height: 46 }}><Tv size={21} /></span>}
                    <span className="ad-c-name"><strong>{a.name}</strong><small>{TYPE_LABEL[a.type]}</small></span>
                    <ChevronDown size={18} className="ad-c-arrow" aria-hidden="true" />
                  </div>
                  <div className="ad-c-foot">
                    <b className="ad-price">{money(a.price)}</b>
                    {payCell(a)}
                  </div>
                  <div className="ad-more"><div><AdMore a={a} onFile={() => viewFile(a)} /></div></div>
                </article>
              );
            })}
          </div>
        )}

        {canAdd && (
          <button type="button" className={`tk-fab ${select.active || list.some(a => a.id === openId) ? 'rc-fab-hidden' : ''}`} onClick={() => setPicking(true)} aria-label="إشهار جديد" title="إشهار جديد">
            <Plus size={22} strokeWidth={2.5} />
          </button>
        )}
        {dialog}
        {pickBar}
      </div>
    );
  }

  return (
    <div className="tk-page tk-scope equipment-page-wrapper tc-page ad-page">
      <div className="tk-actions-row tsk-sticky">
        <TopbarSearch value={query} onChange={search} placeholder="ابحث بالاسم، الهاتف..." />
        {filterBar}
        {canAdd && <button type="button" className="btn-primary" onClick={() => setPicking(true)}><Plus size={18} />إشهار جديد</button>}
      </div>

      <div className="table-pagination-wrapper">
        <ItemsPerPageSelector itemsPerPage={itemsPerPage} onItemsPerPageChange={setItemsPerPage} onPageChange={setCurrentPage} />
        <div className="users-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>الاسم / العميل</th>
                <th>النوع</th>
                <th>الهاتف</th>
                <th>السعر</th>
                <th>المدفوع</th>
                <th>انتهاء العقد</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '48px 0' }}>
                    <div className="loading-container">
                      <div className="premium-loader">
                        <div className="loader-ring"></div>
                        <div className="loader-ring"></div>
                        <div className="loader-ring"></div>
                        <Megaphone size={24} className="loader-icon" />
                      </div>
                      <p>جاري التحميل...</p>
                    </div>
                  </td>
                </tr>
              ) : paged.map(a => (
                <tr key={a.id} className={`tc-op-row ${select.picked(a) ? 'tc-row-picked tsk-picked' : ''}`} {...pressProps(a)}>
                  <td data-label="الاسم / العميل">
                    <div className="ad-name-cell">
                      {select.picked(a) ? <CheckCircle2 size={18} className="tc-row-check" /> : thumb(a, 38)}
                      <span>
                        <strong>{a.name}</strong>
                        {(a.legal_rep || a.address) && <small>{[a.legal_rep, a.address].filter(Boolean).join(' · ')}</small>}
                        {a.email && <small dir="ltr" className="ad-mail">{a.email}</small>}
                      </span>
                    </div>
                  </td>
                  <td data-label="النوع">{typeBadge(a)}</td>
                  <td data-label="الهاتف" dir="ltr" className="ad-ltr">{a.phone || '—'}</td>
                  <td data-label="السعر"><b className="ad-price">{money(a.price)}</b></td>
                  <td data-label="المدفوع"><div className="ad-paid-cell">{money(a.paid)}{payCell(a)}</div></td>
                  <td data-label="انتهاء العقد">{endCell(a)}</td>
                </tr>
              ))}
              {!loading && paged.length === 0 && (
                <tr><td colSpan={6}><StateIcon /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        {!loading && list.length > 0 && (
          <Pagination totalItems={list.length} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} onItemsPerPageChange={setItemsPerPage} />
        )}
      </div>
      {opened && <AdView a={opened} onFile={() => viewFile(opened)} onClose={() => setOpenId(null)} />}
      {dialog}
      {pickBar}
    </div>
  );
};
