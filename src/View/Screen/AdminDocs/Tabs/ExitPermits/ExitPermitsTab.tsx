import React from 'react';
import { Plus, XCircle, User, Printer, Clock, FileText, Users, Edit2, LogOut, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useExitPermitsController } from './ExitPermitsController';
import { CustomDropdown } from '../../../../widget/CustomDropdown';
import { PrintableExitPermit } from './PrintableExitPermit';

// We can reuse the CSS from MissionOrdersTab for the cards layout, 
// since the user wanted the beautiful layout we just created.
import '../MissionOrders/MissionOrdersTab.css'; 
import { DateInput } from '../../../../shared/DateInput';

export const ExitPermitsTab: React.FC = () => {
  const { t } = useTranslation();
  const {
    permits,
    isAddOpen,
    setIsAddOpen,
    permitToPrint,
    isManualEntry,
    toggleManualEntry,
    selectedEmpId,
    handleEmployeeSelect,
    empName,
    setEmpName,
    empRole,
    setEmpRole,
    date,
    setDate,
    exitTime,
    setExitTime,
    returnTime,
    setReturnTime,
    reason,
    setReason,
    handleAddSubmit,
    handlePrint,
    openEdit,
    handleDelete,
    closeForm,
    editingPermitId,
    mockEmployees
  } = useExitPermitsController();

  const employeeOptions = [
    { value: '', label: `-- ${t('admin_docs.choose_employee')} --` },
    ...mockEmployees.map(emp => ({
      value: emp.id,
      label: emp.name,
      icon: <User size={16} />
    }))
  ];

  return (
    <div className="mission-orders-tab fade-in">
      <div className="mission-orders-header">
        <h2>{t('admin_docs.exit_permits')}</h2>
        <button className="primary-btn" onClick={() => setIsAddOpen(true)}>
          <Plus size={18} />
          {t('admin_docs.add_exit_permit')}
        </button>
      </div>

      <div className="orders-grid">
        {permits.map(permit => (
          <div className="order-card fade-in type-exit_permit" key={permit.id}>
            <div className="order-type-ribbon">
              <LogOut size={14} /> <span>{t('admin_docs.exit_permit', 'رخصة خروج')}</span>
            </div>
            <div className="order-card-header">
              <div className="order-info-group">
                <div className="order-avatar">
                  <User size={24} color="#b90000" />
                </div>
                <div className="order-info">
                  <h3>{permit.employeeName}</h3>
                  <span className="order-role">{permit.role}</span>
                </div>
              </div>
              <div className="card-actions" style={{ display: 'flex', gap: '8px' }}>
                <button className="icon-btn tooltip-container" onClick={() => openEdit(permit)} aria-label={t('admin_docs.edit', 'تعديل')} title={t('admin_docs.edit', 'تعديل')}>
                  <Edit2 size={20} />
                </button>
                <button className="icon-btn tooltip-container" style={{ color: '#e74c3c' }} onClick={() => handleDelete(permit.id)} aria-label={t('admin_docs.delete', 'حذف')} title={t('admin_docs.delete', 'حذف')}>
                  <Trash2 size={20} />
                </button>
                <button className="icon-btn print-btn tooltip-container" onClick={() => handlePrint(permit)} aria-label={t('admin_docs.print', 'طباعة')} title={t('admin_docs.print', 'طباعة')}>
                  <Printer size={20} />
                </button>
              </div>
            </div>
            
            <div className="order-card-body">
              <div className="info-item">
                <div className="info-icon bg-red-light"><FileText size={16} /></div>
                <div className="info-content">
                  <span className="info-label">{t('admin_docs.exit_reason')}</span>
                  <span className="info-value">{permit.reason}</span>
                </div>
              </div>

              <div className="dates-row">
                <div className="info-item date-item">
                  <div className="info-icon bg-gray-light"><Clock size={16} /></div>
                  <div className="info-content">
                    <span className="info-label">{t('admin_docs.exit_time')}</span>
                    <span className="info-value date-val">{permit.exitTime}</span>
                  </div>
                </div>
                <div className="info-item date-item">
                  <div className="info-icon bg-gray-light"><Clock size={16} /></div>
                  <div className="info-content">
                    <span className="info-label">{t('admin_docs.return_time')}</span>
                    <span className="info-value date-val">{permit.returnTime}</span>
                  </div>
                </div>
              </div>
              
              <div className="transport-box" style={{ padding: '8px 12px' }}>
                 <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t('admin_docs.date_label', 'التاريخ:')} {permit.date}</span>
              </div>
            </div>
          </div>
        ))}
        {permits.length === 0 && (
          <div className="no-orders-message">
            {t('admin_docs.no_exit_permits')}
          </div>
        )}
      </div>

      {isAddOpen && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleAddSubmit}>
              <div className="modal-header">
                <h3>{editingPermitId ? t('admin_docs.edit_exit_permit', 'تعديل رخصة خروج') : t('admin_docs.add_exit_permit')}</h3>
                <button type="button" className="close-btn" onClick={closeForm}>
                  <XCircle size={20} />
                </button>
              </div>
              <div className="modal-body form-grid">
                
                <div className="form-group full-width" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '10px' }}>
                  <label style={{ margin: 0, fontWeight: 'bold', fontSize: '1.1rem' }}>{t('admin_docs.employee_selection_method', 'طريقة اختيار الموظف')}</label>
                  <div className="segment-group">
                    <div className="segment-item">
                      <input type="radio" id="entry_choose" checked={!isManualEntry} onChange={() => toggleManualEntry(false)} />
                      <label htmlFor="entry_choose" className="segment-label">
                        <div className="segment-icon"><Users size={20} /></div>
                        {t('admin_docs.choose_employee', 'اختيار موظف من القائمة')}
                      </label>
                    </div>
                    <div className="segment-item">
                      <input type="radio" id="entry_manual" checked={isManualEntry} onChange={() => toggleManualEntry(true)} />
                      <label htmlFor="entry_manual" className="segment-label">
                        <div className="segment-icon"><Edit2 size={20} /></div>
                        {t('admin_docs.manual_entry', 'إدخال يدوي')}
                      </label>
                    </div>
                  </div>
                </div>

                {!isManualEntry ? (
                  <div className="form-group full-width" style={{ zIndex: 10 }}>
                    <CustomDropdown
                      label={t('admin_docs.employee_name')}
                      value={selectedEmpId}
                      options={employeeOptions}
                      onChange={handleEmployeeSelect}
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <label>{t('admin_docs.employee_name')}</label>
                    <input type="text" value={empName} onChange={e => setEmpName(e.target.value)} required={isManualEntry} />
                  </div>
                )}

                <div className="form-group" style={{ gridColumn: isManualEntry ? 'auto' : '1 / -1' }}>
                  <label>{t('admin_docs.role')}</label>
                  <input type="text" value={empRole} onChange={e => setEmpRole(e.target.value)} required readOnly={!isManualEntry} style={{ backgroundColor: !isManualEntry ? 'var(--bg-muted, #f9fafb)' : 'var(--card-bg, #ffffff)' }} />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.date_label', 'التاريخ:')}</label>
                  <DateInput type="date" value={date} onChange={e => setDate(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.exit_time')}</label>
                  <DateInput type="time" value={exitTime} onChange={e => setExitTime(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.return_time')}</label>
                  <DateInput type="time" value={returnTime} onChange={e => setReturnTime(e.target.value)} required />
                </div>

                <div className="form-group full-width">
                  <label>{t('admin_docs.exit_reason')}</label>
                  <input type="text" value={reason} onChange={e => setReason(e.target.value)} required />
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={closeForm}>{t('admin_docs.cancel')}</button>
                <button type="submit" className="primary-btn">{t('admin_docs.save_exit_permit', 'حفظ رخصة الخروج')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hidden printable component that only shows on print */}
      {permitToPrint && (
        <PrintableExitPermit permit={permitToPrint} />
      )}
    </div>
  );
};
