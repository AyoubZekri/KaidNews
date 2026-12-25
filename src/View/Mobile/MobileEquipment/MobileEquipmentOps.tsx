import React, { useState } from 'react';
import { Plus, Search, X, Calendar, Package, CheckCircle2 } from 'lucide-react';
import { MobileAppBar } from '../widgets/MobileAppBar';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { MobileLoader } from '../widgets/MobileLoader';

import type { useEquipmentOperationController } from '../../Screen/Equipment/EquipmentOperationController';
import {
  type OperationPermissions, memberNameOf, initials, movementsOf, returnedCount, shortDate,
} from './equipmentUtils';
import { MobileOperationDetails } from './MobileOperationDetails';
import { EquipmentOperationDialog } from '../../Screen/Equipment/EquipmentOperationDialog';
import { MobileEquipmentPrint } from './MobileEquipmentPrint';
import './MobileEquipment.css';
import { giverName, isExternal, loanFilters, ofLoan, type LoanFilter } from '../../Screen/Equipment/receiver';
import { useTaskSelection } from '../../Screen/Tasks/parts/useTaskSelection';
import { OperationsBar } from '../../Screen/Equipment/OperationsBar';
import '../../Screen/TransportCoffee/TransportCoffee.css';
import '../../Screen/Tasks/parts/TaskSelection.css';
import { StateIcon } from '../../widget/StateIcon';

/* eslint-disable @typescript-eslint/no-explicit-any -- operations come untyped from the API */

interface MobileEquipmentOpsProps {
  c: ReturnType<typeof useEquipmentOperationController>;
  can: OperationPermissions;
}

const TABS = [
  { value: '', label: 'الكل' },
  { value: 'held', label: 'بحوزة العضو' },
  { value: 'back', label: 'مسترجعة' },
];

// Phone version of the equipment operations page: handovers, returns and receipts
export const MobileEquipmentOps: React.FC<MobileEquipmentOpsProps> = ({ c, can }) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('');
  const [loan, setLoan] = useState<LoanFilter>('all');
  const { openedId: detailsId, setOpenedId: setDetailsId } = c;
  // undefined = form closed, null = new operation
  const [editing, setEditing] = useState<any | null | undefined>(undefined);
  const [printing, setPrinting] = useState<any | null>(null);

  // A long press on a card: its bar (edit, print, delete)
  const select = useTaskSelection(can.edit || can.delete || can.print);

  const isBack = (op: any) => movementsOf(op).length > 0 && returnedCount(op) === movementsOf(op).length;
  const list = c.operations
    .filter(op => ofLoan(op, loan))
    .filter(op => memberNameOf(op).toLowerCase().includes(query.trim().toLowerCase()) || String(op.id).includes(query.trim()))
    .filter(op => (tab === 'held' ? !isBack(op) : tab === 'back' ? isBack(op) : true));
  const details = detailsId ? c.operations.find(op => String(op.id) === detailsId) : undefined;

  return (
    <div className="meq-page">
      <MobileAppBar title="عمليات العتاد" />

      {/* The search and the tabs stay under the app bar while the operations scroll */}
      <div className="sticky-top-m stack">
      <div className="meq-find">
      <label className="meq-search">
        <Search size={17} />
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث باسم المستلم أو رقم العملية..." />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="مسح البحث"><X size={15} /></button>}
      </label>
      <CustomDropdown options={loanFilters(c.operations)} value={loan} onChange={setLoan} />
      </div>

      <div className="meq-tabs">
        {TABS.map(t => (
          <button key={t.value || 'all'} type="button" className={tab === t.value ? 'on' : ''} onClick={() => setTab(t.value)}>{t.label}</button>
        ))}
      </div>
      </div>

      {c.isLoading && !c.operations.length ? (
        <MobileLoader text="جاري تحميل العمليات..." />
      ) : list.length === 0 ? (
        <StateIcon />
      ) : (
        <div className="meq-list">
          {list.map(op => {
            const name = memberNameOf(op);
            const moves = movementsOf(op);
            const back = returnedCount(op);
            const open = () => setDetailsId(op.id);
            return (
              <article
                key={op.id}
                className={`meq-op tc-op-row ${isBack(op) ? 'done' : ''} ${select.picked(op) ? 'picked tsk-picked' : ''}`}
                role="button"
                tabIndex={0}
                {...select.rowProps(op, open)}
                onKeyDown={e => { if (e.key === 'Enter') open(); }}
              >
                <div className="meq-op-top">
                  <span className="meq-avatar">{select.picked(op) ? <CheckCircle2 size={18} /> : initials(name)}</span>
                  <span className="meq-op-text">
                    <strong>{name}</strong>
                    <small><span dir="ltr">#{op.id}</span> · <Calendar size={11} /> <span dir="ltr">{shortDate(op.operation_date)}</span>{isExternal(op) && ' · خارجية'}</small>
                    {op.due_back && <small>الإرجاع <span dir="ltr">{shortDate(op.due_back)}</span></small>}
                    {giverName(op) && <small>سلّمه {giverName(op)}</small>}
                  </span>
                </div>
                <div className="meq-op-items">
                  {moves.slice(0, 3).map((m: any) => (
                    <em key={m.id} className={m.return_date ? 'back' : ''}>
                      {m.return_date ? <CheckCircle2 size={11} /> : <Package size={11} />} {m.equipment?.name || 'عتاد'} ×{m.quantity}
                    </em>
                  ))}
                  {moves.length > 3 && <em className="more">+{moves.length - 3}</em>}
                </div>
                {moves.length > 0 && (
                  <div className="meq-op-foot">
                    <div className="meq-mini-bar"><div style={{ width: `${(back / moves.length) * 100}%` }} /></div>
                    <small>أُرجع {back} من {moves.length}</small>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <OperationsBar
        s={select}
        operations={list}
        mobile
        onEdit={can.edit ? setEditing : undefined}
        onPrint={can.print ? setPrinting : undefined}
        onDelete={can.delete ? c.deleteOperations : undefined}
      />

      {can.create && !select.active && (
        <button type="button" className="meq-fab" onClick={() => setEditing(null)} aria-label="عملية جديدة" title="عملية جديدة">
          <Plus size={22} strokeWidth={2.5} />
        </button>
      )}

      {details && (
        <MobileOperationDetails
          operation={details}
          can={can}
          onReturn={c.returnEquipment}
          onUndoReturn={c.undoReturnEquipment}
          onClose={() => setDetailsId(null)}
        />
      )}

      {editing !== undefined && (
        <EquipmentOperationDialog
          key={editing?.id ?? 'new'}
          controller={c}
          editingOperation={editing}
          onClose={() => setEditing(undefined)}
        />
      )}

      {printing && <MobileEquipmentPrint operation={printing} members={c.members} onClose={() => setPrinting(null)} />}
    </div>
  );
};
/* eslint-enable @typescript-eslint/no-explicit-any */
