import React, { useCallback, useEffect, useState } from 'react';
import { BriefcaseBusiness, CheckCircle2, ChevronDown, Eye, Filter, Loader2, Pencil, Plus, Search, Send, X } from 'lucide-react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { Capacitor } from '../../../core/functions/native';
import { shareFiles } from '../../../core/functions/shareFiles';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useCan } from '../../../core/functions/useCan';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { Pagination } from '../../widget/Pagination';
import { ItemsPerPageSelector } from '../../widget/ItemsPerPageSelector';
import { StateIcon } from '../../widget/StateIcon';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { openDocument } from '../../widget/openDocument';
import { MobileSelect } from '../../Mobile/widgets/MobileSelect';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import { ShareAppsMenu, type ShareApp } from '../Tasks/parts/TaskShare';
import { go, sendText } from '../Tasks/parts/shareLinks';
import { dayText, fail } from '../Ads/adsModel';
import { BagDialog, BagNote, BagTypePicker } from './BagDialog';
import { gist, isPdf, TYPES, typeOf, viewable, type BagItem, type BagType } from './bagModel';
import '../Equipment/Equipment.css';
import '../Equipment/EquipmentOperations.css';
import '../../Mobile/MobileEquipment/MobileEquipment.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../../Mobile/MobileTasks/MobileTasks.css';
import '../TransportCoffee/TransportCoffee.css';
import '../Ads/Ads.css';
import './Bag.css';

const FILTERS: { value: '' | BagType; label: string }[] = [{ value: '', label: 'الكل' }, ...TYPES.map(t => ({ value: t.value, label: t.label }))];

/**
 * «الحقيبة الرقمية»: the institution's documents, links and notes in one table (cards on a phone), a dropdown
 * to show one kind. «إضافة» asks the kind first, then its title and what it holds; a long press
 * chooses some: one is shown, sent or edited, several are deleted;
 * two quick taps copy a link or a note.
 */
export const Bag: React.FC = () => {
  const can = useCan();
  const mobile = useIsMobile();
  const [items, setItems] = useState<BagItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'' | BagType>('');
  const [query, setQuery] = useState('');
  // «إضافة»: first its kind (picking), then its form (adding)
  const [picking, setPicking] = useState(false);
  const [adding, setAdding] = useState<BagType | null>(null);
  const [editing, setEditing] = useState<BagItem | null>(null);
  const [sending, setSending] = useState<BagItem | null>(null);
  // The document whose file is being fetched
  const [busyId, setBusyId] = useState<number | null>(null);
  // The note being read
  const [reading, setReading] = useState<BagItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const canAdd = can('bag', 'add');
  const canEdit = can('bag', 'edit');
  const canDelete = can('bag', 'delete');
  const select = useTaskSelection(true);

  const load = useCallback(async () => {
    try {
      setItems((await client.get('/bag')).data.data || []);
    } catch (e) {
      fail(e, 'تعذر تحميل الحقيبة');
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
  const searched = items.filter(b => !q || [b.title, b.link, b.body, b.file_name].some(v => (v || '').toLowerCase().includes(q)));
  const list = filter ? searched.filter(b => b.type === filter) : searched;
  const count = (t: '' | BagType) => (t ? searched.filter(b => b.type === t).length : searched.length);
  // The last page emptied (deleted): the one before
  const page = Math.min(currentPage, Math.max(1, Math.ceil(list.length / itemsPerPage)));
  const paged = list.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const choose = (t: '' | BagType) => { setFilter(t); setCurrentPage(1); };
  const search = (v: string) => { setQuery(v); setCurrentPage(1); };

  const removeMany = async (ids: number[]) => {
    try {
      await client.post('/bag/delete', { ids });
      setItems(l => l.filter(b => !ids.includes(b.id)));
    } catch (e) {
      fail(e, 'تعذر الحذف');
    }
  };

  // A document's file, through the API (it has no public link)
  const withBlob = async (b: BagItem, run: (blob: Blob) => void | Promise<void>) => {
    setBusyId(b.id);
    try {
      await run((await client.get('/bag/file', { params: { id: b.id }, responseType: 'blob' })).data as Blob);
    } catch {
      showSnackbar('خطأ', 'تعذّر جلب الوثيقة', '#ef4444');
    } finally {
      setBusyId(null);
    }
  };
  // A document: its file; a link or a note: its title and text
  const send = (b: BagItem, app: ShareApp) => (b.type === 'document'
    ? withBlob(b, blob => shareFiles([{ blob, name: b.file_name || b.title }], app, b.title))
    : sendText(app, `${b.title}\n${gist(b)}`, b.title));
  const open = (b: BagItem) => {
    if (b.type === 'link') { if (b.link) go(b.link); return; }
    if (b.type === 'note') { setReading(b); return; }
    // Word, Excel…: no viewer in the app — the phone app hands it to another one, a browser downloads it
    if (!viewable(b) && Capacitor.isNativePlatform()) { setSending(b); return; }
    void withBlob(b, blob => {
      const url = URL.createObjectURL(blob);
      window.setTimeout(() => URL.revokeObjectURL(url), 10 * 60 * 1000);
      // The viewer knows a PDF by its address
      if (viewable(b)) { openDocument(isPdf(b) ? `${url}#.pdf` : url, b.title, app => send(b, app)); return; }
      const a = document.createElement('a');
      a.href = url;
      a.download = b.file_name || b.title;
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  };

  const copy = async (b: BagItem) => {
    try {
      await navigator.clipboard.writeText(gist(b));
      showSnackbar('تم', 'تم النسخ', '#10b981');
    } catch {
      showSnackbar('خطأ', 'تعذّر النسخ', '#ef4444');
    }
  };

  // A long press chooses it, then a tap on others adds or removes them; two quick taps copy its link or text
  const pressProps = (b: BagItem) => ({
    ...select.rowProps(b, () => undefined),
    onDoubleClick: () => {
      if (select.active || b.type === 'document') return;
      // The browser's own double click selects a word
      window.getSelection()?.removeAllRanges();
      void copy(b);
    },
  });
  const icon = (b: BagItem, size: number) => {
    const Icon = busyId === b.id ? Loader2 : typeOf(b.type).icon;
    return <span className={`ad-thumb bag-ico ${b.type}`} style={{ width: size, height: size }}><Icon size={Math.round(size / 2.2)} className={busyId === b.id ? 'tc-spin' : ''} /></span>;
  };

  const over = (
    <>
      {picking && <BagTypePicker onClose={() => setPicking(false)} onPick={t => { setPicking(false); setAdding(t); }} />}
      {(adding || editing) && (
        <BagDialog key={editing?.id ?? `new-${adding}`} editing={editing} type={adding ?? undefined} onClose={() => { setAdding(null); setEditing(null); }} onChanged={load} />
      )}
      {reading && <BagNote b={reading} onClose={() => setReading(null)} />}
      {sending && <ShareAppsMenu mobile={mobile} onClose={() => setSending(null)} onPick={app => { void send(sending, app); }} />}
      <TaskSelectionBar
        s={select}
        tasks={list}
        mobile={mobile}
        of="bag"
        iconsOnly
        onDelete={canDelete ? removeMany : undefined}
        extra={ids => {
          const one = ids.length === 1 ? items.find(b => b.id === ids[0]) : null;
          if (!one) return [];
          return [
            { key: 'open', label: 'عرض', icon: Eye, onClick: () => open(one) },
            { key: 'send', label: 'إرسال', icon: Send, onClick: () => setSending(one) },
            ...(canEdit ? [{ key: 'edit', label: 'تعديل', icon: Pencil, onClick: () => setEditing(one) }] : []),
          ];
        }}
      />
    </>
  );

  if (mobile) {
    return (
      <div className="tk-mpage tk-scope meq-page tc-page ad-page bag-page">
        <MobileAppBar title="الحقيبة الرقمية" />
        <div className="tk-toolbar tsk-sticky-m">
          <label className="tk-search">
            <Search size={17} />
            <input type="search" value={query} onChange={e => search(e.target.value)} placeholder="بحث..." />
            {query && <button type="button" onClick={() => search('')} aria-label="مسح البحث"><X size={15} /></button>}
          </label>
          <div className="tk-mfilters">
            <MobileSelect
              label="النوع"
              icon={Filter}
              value={filter || 'all'}
              options={FILTERS.map(f => ({ value: f.value || 'all', label: f.label, hint: String(count(f.value)) }))}
              onChange={v => choose(v === 'all' ? '' : (v as BagType))}
              renderTrigger={openIt => (
                <button type="button" className={`tk-filter-btn ${filter ? 'active' : ''}`} onClick={openIt}>
                  <Filter size={15} />
                  <span><small>النوع</small><strong>{FILTERS.find(f => f.value === filter)?.label}</strong></span>
                  <ChevronDown size={15} />
                </button>
              )}
            />
          </div>
        </div>

        {loading && !items.length ? <MobileLoader text="جاري التحميل..." /> : list.length === 0 ? <StateIcon /> : (
          <div className="meq-list">
            {list.map(b => {
              const on = select.picked(b);
              return (
                <article key={b.id} className={`meq-op tc-op-row ad-c ${on ? 'picked tsk-picked' : ''}`} {...pressProps(b)}>
                  <div className="ad-c-top">
                    {on ? <span className="meq-avatar tc-avatar"><CheckCircle2 size={18} /></span> : icon(b, 46)}
                    <span className="ad-c-name"><strong>{b.title}</strong><small>{[typeOf(b.type).label, b.created_by, dayText((b.created_at || '').split(' ')[0] || null)].filter(Boolean).join(' · ')}</small></span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {canAdd && (
          <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setPicking(true)} aria-label="إضافة" title="إضافة">
            <Plus size={22} strokeWidth={2.5} />
          </button>
        )}
        {over}
      </div>
    );
  }

  return (
    <div className="tk-page tk-scope equipment-page-wrapper tc-page ad-page bag-page">
      <div className="tk-actions-row tsk-sticky">
        <TopbarSearch value={query} onChange={search} placeholder="ابحث بالعنوان، المحتوى..." />
        <CustomDropdown
          options={FILTERS.map(f => ({ value: f.value || 'all', label: `${f.label} (${count(f.value)})` }))}
          value={filter || 'all'}
          onChange={v => choose(v === 'all' ? '' : (v as BagType))}
        />
        {canAdd && <button type="button" className="btn-primary" onClick={() => setPicking(true)}><Plus size={18} />إضافة</button>}
      </div>

      <div className="table-pagination-wrapper">
        <ItemsPerPageSelector itemsPerPage={itemsPerPage} onItemsPerPageChange={setItemsPerPage} onPageChange={setCurrentPage} />
        <div className="users-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>العنوان</th>
                <th>النوع</th>
                <th>المحتوى</th>
                <th>أضافه</th>
                <th>التاريخ</th>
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
                        <BriefcaseBusiness size={24} className="loader-icon" />
                      </div>
                      <p>جاري التحميل...</p>
                    </div>
                  </td>
                </tr>
              ) : paged.map(b => (
                  <tr key={b.id} className={`tc-op-row ${select.picked(b) ? 'tc-row-picked tsk-picked' : ''}`} {...pressProps(b)}>
                    <td data-label="العنوان">
                      <div className="ad-name-cell">
                        {select.picked(b) ? <CheckCircle2 size={18} className="tc-row-check" /> : icon(b, 38)}
                        <span><strong>{b.title}</strong></span>
                      </div>
                    </td>
                    <td data-label="النوع"><span className={`tc-badge bag-ico ${b.type}`}>{typeOf(b.type).label}</span></td>
                    <td data-label="المحتوى"><bdi className="bag-gist">{gist(b)}</bdi></td>
                    <td data-label="أضافه">{b.created_by || '—'}</td>
                    <td data-label="التاريخ"><bdi dir="ltr">{dayText((b.created_at || '').split(' ')[0] || null)}</bdi></td>
                  </tr>
              ))}
              {!loading && paged.length === 0 && (
                <tr><td colSpan={5}><StateIcon /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        {!loading && list.length > 0 && (
          <Pagination totalItems={list.length} itemsPerPage={itemsPerPage} currentPage={page} onPageChange={setCurrentPage} onItemsPerPageChange={setItemsPerPage} />
        )}
      </div>
      {over}
    </div>
  );
};
