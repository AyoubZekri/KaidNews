import React, { useCallback, useEffect, useState } from 'react';
import { Bus, Coffee, Plus, Calendar, Search, X, ChevronDown, Filter, CheckCircle2, HandCoins } from 'lucide-react';
import client from '../../../core/api/client';
import { useCan } from '../../../core/functions/useCan';
import { showSnackbar } from '../../../core/functions/Snacpar';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { Pagination } from '../../widget/Pagination';
import { ItemsPerPageSelector } from '../../widget/ItemsPerPageSelector';
import { StateIcon } from '../../widget/StateIcon';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { MobileSelect } from '../../Mobile/widgets/MobileSelect';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { moneyText } from '../Payments/finance/financeUtils';
import { TransportCoffeeDialog } from './TransportCoffeeDialog';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import { fail, fullName, KIND_LABEL, owed, type CoffeeType, type FundLite, type Kind, type Member, type Op } from './transportCoffeeModel';
import '../Equipment/Equipment.css';
import '../Equipment/EquipmentOperations.css';
import '../../Mobile/MobileEquipment/MobileEquipment.css';
import '../../shared/kit.css';
import '../Tasks/Tasks.css';
import '../../Mobile/MobileTasks/MobileTasks.css';
import './TransportCoffee.css';

const FILTERS: { value: '' | Kind; label: string }[] = [
  { value: '', label: 'الكل' },
  { value: 'transport', label: 'تنقل' },
  { value: 'coffee', label: 'قهوة' },
];

const shortDate = (d: string) => (d ? new Date(d).toLocaleDateString('en-GB') : '');

/**
 * «النقل والقهوة», like the other pages: the operations in a table (cards on a phone) with a filter transport / coffee,
 * and «عملية جديدة» opens the add dialog. A long press on an operation starts choosing several, as on «المهام»: the bar at
 * the bottom deletes them together, or edits the one chosen. Each shows whether it is paid.
 */
export const TransportCoffee: React.FC = () => {
  const can = useCan();
  const mobile = useIsMobile();
  const canAdd = can('transportCoffee', 'add');
  const canManage = can('transportCoffee', 'manageTypes');
  const canDelete = can('transportCoffee', 'delete');
  // Who adds also edits and marks paid (a role saved before «تعديل» existed has only «إضافة»)
  const canEdit = can('transportCoffee', 'edit') || canAdd;

  const [ops, setOps] = useState<Op[]>([]);
  const [types, setTypes] = useState<CoffeeType[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [funds, setFunds] = useState<FundLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'' | Kind>('');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Op | null>(null);
  // A long press chooses operations, as on «المهام»: the bar at the bottom edits one or deletes them
  const select = useTaskSelection(canEdit || canDelete);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const load = useCallback(async () => {
    try {
      const res = await client.get('/transport-coffee');
      setOps(res.data.data || []);
      setTypes(res.data.types || []);
      setMembers(res.data.members || []);
      setFunds(res.data.funds || []);
    } catch (e) {
      fail(e, 'تعذر تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first load
  useEffect(() => { load(); }, [load]);

  // Searched by the member's name, then filtered transport / coffee
  const searched = ops.filter(o => fullName(o.member).toLowerCase().includes(query.trim().toLowerCase()));
  const list = filter ? searched.filter(o => o.kind === filter) : searched;
  const count = (f: '' | Kind) => (f ? searched.filter(o => o.kind === f).length : searched.length);
  const paged = list.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const choose = (f: '' | Kind) => { setFilter(f); setCurrentPage(1); };
  const search = (v: string) => { setQuery(v); setCurrentPage(1); };

  const removeMany = async (ids: number[]) => {
    try {
      await client.post('/transport-coffee/delete', { ids });
      setOps(l => l.filter(o => !ids.includes(o.id)));
    } catch (e) {
      fail(e, 'تعذر الحذف');
    }
  };

  // «دفع»: the chosen operations not paid yet become paid
  const payMany = async (ids: number[]) => {
    try {
      await client.post('/transport-coffee/pay', { ids });
      showSnackbar('تم', 'تم الدفع', '#10b981');
      load();
    } catch (e) {
      fail(e, 'تعذر الدفع');
    }
  };

  const pickBar = (
    <TaskSelectionBar
      s={select}
      tasks={list}
      mobile={mobile}
      of="operations"
      onEdit={canEdit ? id => { const op = ops.find(o => o.id === id); if (op) setEditing(op); } : undefined}
      onDelete={canDelete ? removeMany : undefined}
      iconsOnly
      extra={ids => {
        const unpaid = ops.filter(o => ids.includes(o.id) && owed(o) > 0).map(o => o.id);
        return canEdit && unpaid.length ? [{ key: 'pay', label: 'دفع', icon: HandCoins, tone: 'tc-pay', onClick: () => payMany(unpaid) }] : [];
      }}
    />
  );
  // A row does nothing on a tap unless choosing
  const pressProps = (o: Op) => select.rowProps(o, () => {});

  // Paid, or not (coffee: a debt on the member)
  const paidState = (o: Op) => (owed(o) > 0
    ? <span className="tc-paid-state owed">غير خالص</span>
    : <span className="tc-paid-state done">خالص</span>);

  // Coffee: its kind (and how many) in place of «قهوة»
  const kindText = (o: Op) => KIND_LABEL[o.kind];
  const kindBadge = (o: Op) => (
    <span className={`tc-badge ${o.kind}`}>{o.kind === 'transport' ? <Bus size={14} /> : <Coffee size={14} />} {kindText(o)}</span>
  );
  const amountCell = (o: Op) => (
    <b className={`tc-op-amount ${o.kind}`}>{o.kind === 'transport' ? '-' : '+'}{moneyText(o.amount)}</b>
  );

  // The filter, as on «المواعيد»: a dropdown on the computer, a bottom sheet on phones; each choice with how many
  const filterBar = mobile ? (
    <div className="tk-mfilters">
      <MobileSelect
        label="النوع"
        icon={Filter}
        value={filter || 'all'}
        options={FILTERS.map(f => ({ value: f.value || 'all', label: f.label, hint: String(count(f.value)) }))}
        onChange={v => choose(v === 'all' ? '' : (v as Kind))}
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
      onChange={v => choose(v === 'all' ? '' : (v as Kind))}
    />
  );

  const dialog = (adding || editing) && (
    <TransportCoffeeDialog
      key={editing?.id ?? 'new'}
      editing={editing}
      onClose={() => { setAdding(false); setEditing(null); }}
      onChanged={load}
      members={members}
      types={types}
      funds={funds}
      canManage={canManage}
    />
  );

  if (mobile) {
    return (
      <div className="tk-mpage tk-scope meq-page tc-page">
        <MobileAppBar title="النقل والقهوة" />
        <div className="tk-toolbar tsk-sticky-m">
          <label className="tk-search">
            <Search size={17} />
            <input type="search" value={query} onChange={e => search(e.target.value)} placeholder="ابحث باسم العضو..." />
            {query && <button type="button" onClick={() => search('')} aria-label="مسح البحث"><X size={15} /></button>}
          </label>
          {filterBar}
        </div>

        {loading && !ops.length ? (
          <MobileLoader text="جاري التحميل..." />
        ) : list.length === 0 ? (
          <StateIcon />
        ) : (
          <div className="meq-list">
            {list.map(o => {
              const on = select.picked(o);
              return (
                <article key={o.id} className={`meq-op tc-op-row ${on ? 'picked tsk-picked' : ''}`} {...pressProps(o)}>
                  <div className="meq-op-top">
                    <span className={`meq-avatar tc-avatar ${o.kind}`}>{on ? <CheckCircle2 size={18} /> : o.kind === 'transport' ? <Bus size={18} /> : <Coffee size={18} />}</span>
                    <span className="meq-op-text">
                      <strong>{fullName(o.member)}</strong>
                      <small>{kindText(o)} · <Calendar size={11} /> <span dir="ltr">{shortDate(o.op_date)}</span></small>
                    </span>
                    <span className="tc-op-side">
                      {amountCell(o)}
                      {paidState(o)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {canAdd && (
          <button type="button" className={`tk-fab ${select.active ? 'rc-fab-hidden' : ''}`} onClick={() => setAdding(true)} aria-label="عملية جديدة" title="عملية جديدة">
            <Plus size={22} strokeWidth={2.5} />
          </button>
        )}
        {dialog}
        {pickBar}
      </div>
    );
  }

  return (
    <div className="tk-page tk-scope equipment-page-wrapper tc-page">
      {/* Stays on top while the operations scroll, as on «المواعيد» */}
      <div className="tk-actions-row tsk-sticky">
        <TopbarSearch value={query} onChange={search} placeholder="ابحث باسم العضو..." />
        {filterBar}
        {canAdd && <button type="button" className="btn-primary" onClick={() => setAdding(true)}><Plus size={18} />عملية جديدة</button>}
      </div>

      <div className="table-pagination-wrapper">
        <ItemsPerPageSelector itemsPerPage={itemsPerPage} onItemsPerPageChange={setItemsPerPage} onPageChange={setCurrentPage} />
        <div className="users-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>اسم العضو</th>
                <th>النوع</th>
                <th>المبلغ</th>
                <th>الحالة</th>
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
                        <Coffee size={24} className="loader-icon" />
                      </div>
                      <p>جاري التحميل...</p>
                    </div>
                  </td>
                </tr>
              ) : paged.map(o => (
                <tr key={o.id} className={`tc-op-row ${select.picked(o) ? 'tc-row-picked tsk-picked' : ''}`} {...pressProps(o)}>
                  <td data-label="اسم العضو" style={{ fontWeight: 700, color: 'var(--text-h, #1f2937)' }}>
                    {select.picked(o) && <CheckCircle2 size={16} className="tc-row-check" />}{fullName(o.member)}
                  </td>
                  <td data-label="النوع">{kindBadge(o)}</td>
                  <td data-label="المبلغ">{amountCell(o)}</td>
                  <td data-label="الحالة">{paidState(o)}</td>
                  <td data-label="التاريخ">{shortDate(o.op_date)}</td>
                </tr>
              ))}
              {!loading && paged.length === 0 && (
                <tr><td colSpan={5}><StateIcon /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        {!loading && list.length > 0 && (
          <Pagination
            totalItems={list.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>
      {dialog}
      {pickBar}
    </div>
  );
};
