import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Package } from 'lucide-react';
import { EquipmentOperationDialog } from './EquipmentOperationDialog';
import { OperationDetailsDialog } from './OperationDetailsDialog';
import { EquipmentPrintDialog } from './EquipmentPrintDialog';
import { CustomDropdown } from '../../widget/CustomDropdown';
import { Pagination } from '../../widget/Pagination';
import { ItemsPerPageSelector } from '../../widget/ItemsPerPageSelector';
import { useCan } from '../../../core/functions/useCan';
import { useEquipmentOperationController } from './EquipmentOperationController';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { MobileEquipmentOps } from '../../Mobile/MobileEquipment/MobileEquipmentOps';
import { shortDate } from '../../Mobile/MobileEquipment/equipmentUtils';
import { giverName, isExternal, loanFilters, ofLoan, receiverName, type LoanFilter } from './receiver';
import './Equipment.css';
import './EquipmentOperations.css';
import { useTaskSelection } from '../Tasks/parts/useTaskSelection';
import { OperationsBar } from './OperationsBar';
import '../TransportCoffee/TransportCoffee.css';
import '../Tasks/parts/TaskSelection.css';
import { StateIcon } from '../../widget/StateIcon';

export const EquipmentOperations: React.FC = () => {
  const can = useCan();

  const controller = useEquipmentOperationController();
  const { operations, members, isLoading, returnEquipment, undoReturnEquipment, deleteOperations, openedId: selectedOperationId, setOpenedId: setSelectedOperationId } = controller;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOperation, setEditingOperation] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loan, setLoan] = useState<LoanFilter>('all');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [printingOperation, setPrintingOperation] = useState<any | null>(null);

  const selectedOperation = selectedOperationId ? operations.find(op => String(op.id) === selectedOperationId) : null;
  const list = operations.filter(op => ofLoan(op, loan));
  const paginatedOperations = list.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // A long press on a row: its bar (edit, print, delete)
  const canEdit = can('equipmentOperations', 'edit');
  const canDelete = can('equipmentOperations', 'delete');
  const canPrint = can('equipmentOperations', 'print');
  const select = useTaskSelection(canEdit || canDelete || canPrint);

  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <MobileEquipmentOps
        c={controller}
        can={{
          create: can('equipmentOperations', 'handover') || can('equipmentOperations', 'return'),
          edit: canEdit,
          delete: canDelete,
          print: canPrint,
          giveBack: can('equipmentOperations', 'return'),
        }}
      />
    );
  }

  const handleEdit = (op: any) => {
    setEditingOperation(op);
    setIsDialogOpen(true);
  };

  return (
    <div className="equipment-page-wrapper">
      {/* Stays on top while the operations scroll */}
      <div className="equipment-header sticky-top eqo-header">
        {(can('equipmentOperations', 'handover') || can('equipmentOperations', 'return')) && (
          <button className="add-eq-btn" onClick={() => { setEditingOperation(null); setIsDialogOpen(true); }}>
            <ArrowLeftRight size={20} />
            عملية جديدة
          </button>
        )}
        <CustomDropdown options={loanFilters(operations)} value={loan} onChange={v => { setLoan(v); setCurrentPage(1); }} />
      </div>

      <div className="table-pagination-wrapper" style={{ marginTop: '24px' }}>
        <ItemsPerPageSelector itemsPerPage={itemsPerPage} onItemsPerPageChange={setItemsPerPage} onPageChange={setCurrentPage} />
        <div className="users-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>رقم العملية</th>
                <th>المستلم</th>
                <th>سلّمه</th>
                <th>عدد العتاد</th>
                <th>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '48px 0' }}>
                    <div className="loading-container">
                      <div className="premium-loader">
                        <div className="loader-ring"></div>
                        <div className="loader-ring"></div>
                        <div className="loader-ring"></div>
                        <Package size={24} className="loader-icon" />
                      </div>
                      <p>جاري تحميل العمليات...</p>
                    </div>
                  </td>
                </tr>
              ) : paginatedOperations.map(op => {
                const itemCount = op.movements ? op.movements.length : 0;

                return (
                  <tr key={op.id} className={`eqo-row tc-op-row ${select.picked(op) ? 'tc-row-picked tsk-picked' : ''}`} {...select.rowProps(op, () => setSelectedOperationId(op.id))}>
                    <td data-label="رقم العملية">{select.picked(op) && <CheckCircle2 size={18} className="tc-row-check" />}#{op.id}</td>
                    <td data-label="المستلم" style={{ fontWeight: 700, color: 'var(--text-h, #1f2937)' }}>
                      {receiverName(op)}{isExternal(op) && <em className="eq-out">خارجية</em>}
                      {op.due_back && <small className="eq-due">الإرجاع {shortDate(op.due_back)}</small>}
                    </td>
                    <td data-label="سلّمه">{giverName(op) || '—'}</td>
                    <td data-label="عدد العتاد">
                      <span className="qty-badge-table">{itemCount}</span>
                    </td>
                    <td data-label="التاريخ">{new Date(op.operation_date).toLocaleDateString('en-GB')}</td>
                  </tr>
                );
              })}
              {!isLoading && paginatedOperations.length === 0 && (
                <tr>
                  <td colSpan={5}><StateIcon /></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && list.length > 0 && (
          <Pagination
            totalItems={list.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>

      <OperationsBar
        s={select}
        operations={list}
        mobile={false}
        onEdit={canEdit ? handleEdit : undefined}
        onPrint={canPrint ? setPrintingOperation : undefined}
        onDelete={canDelete ? deleteOperations : undefined}
      />

      {isDialogOpen && <EquipmentOperationDialog
        onClose={() => { setIsDialogOpen(false); setEditingOperation(null); }}
        controller={controller}
        editingOperation={editingOperation}
      />}

      <OperationDetailsDialog
        isOpen={!!selectedOperation}
        onClose={() => setSelectedOperationId(null)}
        operation={selectedOperation}
        onReturnEquipment={returnEquipment}
        onUndoReturnEquipment={undoReturnEquipment}
      />

      <EquipmentPrintDialog
        isOpen={!!printingOperation}
        onClose={() => setPrintingOperation(null)}
        operation={printingOperation}
        members={members}
      />
    </div>
  );
};
