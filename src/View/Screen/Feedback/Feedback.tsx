import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, X, ChevronDown, Filter, Pencil, Reply, MessageSquareWarning } from 'lucide-react';
import client from '../../../core/api/client';
import { DATA_CHANGED } from '../../../core/api/dataChanged';
import { useCan } from '../../../core/functions/useCan';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { editableNow } from '../../../core/functions/editWindow';
import { Pagination } from '../../widget/Pagination';
import { StateIcon } from '../../widget/StateIcon';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { MobileSelect } from '../../Mobile/widgets/MobileSelect';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import { FeedbackDialog } from './FeedbackDialog';
import { FeedbackView } from './FeedbackView';
import { FeedbackCard } from './FeedbackCard';
import { authorName, fail, KINDS, type FeedbackItem, type FeedbackKind } from './feedbackModel';
import '../Equipment/Equipment.css';
import '../Equipment/EquipmentOperations.css';
import '../../Mobile/MobileEquipment/MobileEquipment.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../../Mobile/MobileTasks/MobileTasks.css';
import '../TransportCoffee/TransportCoffee.css';
import './Feedback.css';

const FILTERS: { value: '' | FeedbackKind; label: string }[] = [{ value: '', label: 'الكل' }, ...KINDS.map(k => ({ value: k.value, label: k.label }))];

/**
 * «الانشغالات», like the other pages: a table (cards on a phone) with a filter by kind, «جديد» opens
 * the add dialog, a tap opens one (its answer; with «reply» its state and answer are set there). A long press chooses
 * several: edit one's own (ten minutes, not answered yet), their state, delete.
 */
export const Feedback: React.FC = () => {
  const can = useCan();
  const mobile = useIsMobile();
  const canReply = can('feedback', 'reply');
  const canDelete = can('feedback', 'delete');

  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'' | FeedbackKind>('');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<FeedbackItem | null>(null);
  // Being answered (the bar's «رد»)
  const [viewing, setViewing] = useState<{ item: FeedbackItem; replying?: boolean } | null>(null);
  // The card opened by a tap (it grows; another tap closes it)
  const [openId, setOpenId] = useState<number | null>(null);
  const select = useTaskSelection(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  const load = useCallback(async () => {
    try {
      const res = await client.get('/feedback');
      setItems(res.data.data || []);
    } catch (e) {
      fail(e, 'تعذر تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first load
  useEffect(() => { load(); }, [load]);

  // Saved elsewhere (a reply, a new one, a delete): the server's change number moved, the list reloads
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
  const searched = items.filter(f => !q || f.body.toLowerCase().includes(q) || authorName(f).toLowerCase().includes(q));
  const list = filter ? searched.filter(f => f.kind === filter) : searched;
  const count = (k: '' | FeedbackKind) => (k ? searched.filter(f => f.kind === k).length : searched.length);
  const paged = list.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const choose = (k: '' | FeedbackKind) => { setFilter(k); setCurrentPage(1); };
  const search = (v: string) => { setQuery(v); setCurrentPage(1); };

  // Edited: only by its writer; deleted: by its writer or with «delete» — both only in the ten minutes after it was added
  const deletable = (f: FeedbackItem) => (f.mine || canDelete) && editableNow(f);
  const editable = (f: FeedbackItem) => f.mine && editableNow(f);

  const removeMany = async (ids: number[]) => {
    try {
      await client.post('/feedback/delete', { ids });
      setItems(l => l.filter(f => !ids.includes(f.id)));
    } catch (e) {
      fail(e, 'تعذر الحذف');
    }
  };

  const pickBar = (
    <TaskSelectionBar
      s={select}
      tasks={list.map(f => ({ ...f, editable_until: deletable(f) ? null : 0 }))}
      mobile={mobile}
      of="feedback"
      // Always shown (to its writer and with «delete»); greyed out once the ten minutes are over
      onDelete={canDelete || list.some(f => f.mine) ? removeMany : undefined}
      iconsOnly
      extra={ids => {
        const chosen = items.filter(f => ids.includes(f.id));
        const one = chosen.length === 1 ? chosen[0] : null;
        return [
          ...(one && editable(one) ? [{ key: 'edit', label: 'تعديل', icon: Pencil, onClick: () => setEditing(one) }] : []),
          ...(one && canReply ? [{ key: 'reply', label: 'رد', icon: Reply, tone: 'fb-reply-tone', onClick: () => setViewing({ item: one, replying: true }) }] : []),
        ];
      }}
    />
  );
  const pressProps = (f: FeedbackItem) => select.rowProps(f, () => setOpenId(id => (id === f.id ? null : f.id)));

  const filterBar = mobile ? (
    <div className="tk-mfilters">
      <MobileSelect
        label="النوع"
        icon={Filter}
        value={filter || 'all'}
        options={FILTERS.map(f => ({ value: f.value || 'all', label: f.label, hint: String(count(f.value)) }))}
        onChange={v => choose(v === 'all' ? '' : (v as FeedbackKind))}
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
      onChange={v => choose(v === 'all' ? '' : (v as FeedbackKind))}
    />
  );

  const dialogs = (
    <>
      {(adding || editing) && (
        <FeedbackDialog key={editing?.id ?? 'new'} editing={editing} onClose={() => { setAdding(false); setEditing(null); }} onChanged={load} />
      )}
      {viewing && <FeedbackView key={`${viewing.item.id}-${viewing.replying ? 'r' : 'v'}`} item={viewing.item} replying={viewing.replying} onClose={() => setViewing(null)} onChanged={load} />}
    </>
  );

  // The cards: as many columns as fit on a computer, one on a phone
  const cards = (shown: FeedbackItem[]) => (
    <div className="fb-grid">
      {shown.map(f => <FeedbackCard key={f.id} f={f} picked={select.picked(f)} open={openId === f.id} press={pressProps(f)} />)}
    </div>
  );

  if (mobile) {
    return (
      <div className="tk-mpage tk-scope meq-page tc-page fb-page">
        <MobileAppBar title="الانشغالات" />
        <div className="tk-toolbar tsk-sticky-m">
          <label className="tk-search">
            <Search size={17} />
            <input type="search" value={query} onChange={e => search(e.target.value)} placeholder="ابحث..." />
            {query && <button type="button" onClick={() => search('')} aria-label="مسح البحث"><X size={15} /></button>}
          </label>
          {filterBar}
        </div>

        {loading && !items.length ? <MobileLoader text="جاري التحميل..." /> : list.length === 0 ? <StateIcon /> : cards(list)}

        <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setAdding(true)} aria-label="جديد" title="جديد">
          <Plus size={22} strokeWidth={2.5} />
        </button>
        {dialogs}
        {pickBar}
      </div>
    );
  }

  return (
    <div className="tk-page tk-scope equipment-page-wrapper tc-page fb-page">
      <div className="tk-actions-row tsk-sticky">
        <TopbarSearch value={query} onChange={search} placeholder="ابحث..." />
        {filterBar}
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}><Plus size={18} />جديد</button>
      </div>

      {loading ? (
        <div className="loading-container fb-loading">
          <div className="premium-loader">
            <div className="loader-ring"></div>
            <div className="loader-ring"></div>
            <div className="loader-ring"></div>
            <MessageSquareWarning size={24} className="loader-icon" />
          </div>
          <p>جاري التحميل...</p>
        </div>
      ) : list.length === 0 ? <StateIcon /> : (
        <>
          {cards(paged)}
          {list.length > itemsPerPage && (
            <Pagination totalItems={list.length} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} onItemsPerPageChange={setItemsPerPage} />
          )}
        </>
      )}
      {dialogs}
      {pickBar}
    </div>
  );
};
