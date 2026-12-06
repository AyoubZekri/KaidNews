import React from 'react';
import { Plus, XCircle, User, Printer, MapPin, Calendar, FileText, Car, ArrowLeft, Edit2, Trash2, Users } from 'lucide-react';
import { useMissionOrdersController } from './MissionOrdersController';
import { CustomDropdown } from '../../../../widget/CustomDropdown';
import { PrintableMissionOrder } from './PrintableMissionOrder';
import './MissionOrdersTab.css';
import { DateInput } from '../../../../shared/DateInput';

export const MissionOrdersTab: React.FC = () => {
  const {
    t,
    orders,
    isAddOpen,
    setIsAddOpen,
    orderToPrint,
    isManualEntry,
    toggleManualEntry,
    selectedEmpId,
    handleEmployeeSelect,
    empName,
    setEmpName,
    empRole,
    setEmpRole,
    destination,
    setDestination,
    purpose,
    setPurpose,
    departureDate,
    setDepartureDate,
    returnDate,
    setReturnDate,
    transportMeans,
    setTransportMeans,
    registrationNumber,
    setRegistrationNumber,
    address,
    setAddress,
    companions,
    setCompanions,
    handleAddSubmit,
    handlePrint,
    openEdit,
    handleDelete,
    closeForm,
    editingOrderId,
    documentType,
    setDocumentType,
    mockEmployees
  } = useMissionOrdersController();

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
        <h2>{t('admin_docs.mission_orders')}</h2>
        <button className="primary-btn" onClick={() => setIsAddOpen(true)}>
          <Plus size={18} />
          {t('admin_docs.add_mission_order')}
        </button>
      </div>

      <div className="orders-grid">
        {orders.map(order => (
          <div className={`order-card fade-in type-${order.documentType || 'mission_order'}`} key={order.id}>
            <div className="order-type-ribbon">
              {order.documentType === 'mission_assignment' ? (
                <><MapPin size={14} /> <span>{t('admin_docs.mission_assignment', 'تكليف بمهمة')}</span></>
              ) : (
                <><FileText size={14} /> <span>{t('admin_docs.mission_order', 'أمر بمهمة')}</span></>
              )}
            </div>
            <div className="order-card-header">
              <div className="order-info-group">
                <div className="order-avatar">
                  <User size={24} color="#b90000" />
                </div>
                <div className="order-info">
                  <h3>{order.employeeName}</h3>
                  <span className="order-role">{order.role}</span>
                </div>
                {order.documentType === 'mission_assignment' && order.companions && order.companions.length > 0 && (
                  <div className="companions-badge tooltip-container" title={order.companions.join('، ')}>
                    <Users size={14} />
                    <span>+{order.companions.length}</span>
                  </div>
                )}
              </div>
              <div className="card-actions" style={{ display: 'flex', gap: '8px' }}>
                <button className="icon-btn tooltip-container" onClick={() => openEdit(order)} aria-label={t('admin_docs.edit', 'تعديل')} title={t('admin_docs.edit', 'تعديل')}>
                  <Edit2 size={20} />
                </button>
                <button className="icon-btn tooltip-container" style={{ color: '#e74c3c' }} onClick={() => handleDelete(order.id)} aria-label={t('admin_docs.delete', 'حذف')} title={t('admin_docs.delete', 'حذف')}>
                  <Trash2 size={20} />
                </button>
                <button className="icon-btn print-btn tooltip-container" onClick={() => handlePrint(order)} aria-label={t('admin_docs.print', 'طباعة')} title={t('admin_docs.print', 'طباعة')}>
                  <Printer size={20} />
                </button>
              </div>
            </div>
            
            <div className="order-card-body">

              <div className="info-item">
                <div className="info-icon bg-red-light"><MapPin size={16} /></div>
                <div className="info-content">
                  <span className="info-label">{t('admin_docs.destination')}</span>
                  <span className="info-value">
                    {order.destination}
                    {order.documentType === 'mission_assignment' && order.address && (
                      <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px', fontWeight: 'normal' }}>
                        {order.address}
                      </span>
                    )}
                  </span>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon bg-red-light"><FileText size={16} /></div>
                <div className="info-content">
                  <span className="info-label">{t('admin_docs.purpose')}</span>
                  <span className="info-value">{order.purpose}</span>
                </div>
              </div>

              <div className="dates-row">
                <div className="info-item date-item">
                  <div className="info-icon bg-gray-light"><Calendar size={16} /></div>
                  <div className="info-content">
                    <span className="info-label">{t('admin_docs.departure_date')}</span>
                    <span className="info-value date-val">{order.departureDate}</span>
                  </div>
                </div>
                <ArrowLeft size={16} className="date-arrow" />
                <div className="info-item date-item">
                  <div className="info-icon bg-gray-light"><Calendar size={16} /></div>
                  <div className="info-content">
                    <span className="info-label">{t('admin_docs.return_date')}</span>
                    <span className="info-value date-val">{order.returnDate}</span>
                  </div>
                </div>
              </div>

              <div className="transport-box">
                <div className="transport-icon"><Car size={18} /></div>
                <div className="transport-details">
                  <span className="transport-title">{t('admin_docs.transport_means')}</span>
                  <div className="transport-value">
                    {order.transportMeans}
                    {order.registrationNumber && <span className="reg-badge">{order.registrationNumber}</span>}
                  </div>
                </div>
              </div>


            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="no-orders-message">
            {t('admin_docs.no_orders')}
          </div>
        )}
      </div>

      {isAddOpen && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleAddSubmit}>
              <div className="modal-header">
                <h3>{editingOrderId ? t('admin_docs.edit_mission_order', 'تعديل التكليف') : t('admin_docs.add_mission_order')}</h3>
                <button type="button" className="close-btn" onClick={closeForm}>
                  <XCircle size={20} />
                </button>
              </div>
              <div className="modal-body form-grid">
                
                <div className="form-group full-width" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  <label style={{ margin: 0, fontWeight: 'bold', fontSize: '1.1rem' }}>{t('admin_docs.document_type', 'نوع الوثيقة')}</label>
                  <div className="segment-group">
                    <div className="segment-item">
                      <input type="radio" id="doc_order" checked={documentType === 'mission_order'} onChange={() => setDocumentType('mission_order')} />
                      <label htmlFor="doc_order" className="segment-label">
                        <div className="segment-icon"><FileText size={20} /></div>
                        {t('admin_docs.mission_order', 'أمر بمهمة')}
                      </label>
                    </div>
                    <div className="segment-item">
                      <input type="radio" id="doc_assignment" checked={documentType === 'mission_assignment'} onChange={() => setDocumentType('mission_assignment')} />
                      <label htmlFor="doc_assignment" className="segment-label">
                        <div className="segment-icon"><MapPin size={20} /></div>
                        {t('admin_docs.mission_assignment', 'تكليف بمهمة')}
                      </label>
                    </div>
                  </div>
                </div>
                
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
                  <label>{t('admin_docs.destination')}</label>
                  <input type="text" value={destination} onChange={e => setDestination(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.purpose')}</label>
                  <input type="text" value={purpose} onChange={e => setPurpose(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.departure_date')}</label>
                  <DateInput type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.return_date')}</label>
                  <DateInput type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.transport_means')}</label>
                  <input type="text" value={transportMeans} onChange={e => setTransportMeans(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>{t('admin_docs.registration_number')}</label>
                  <input type="text" value={registrationNumber} onChange={e => setRegistrationNumber(e.target.value)} />
                </div>

                {documentType === 'mission_assignment' && (
                  <>
                    <div className="form-group full-width">
                      <label>{t('admin_docs.address', 'العنوان')}</label>
                      <input type="text" value={address} onChange={e => setAddress(e.target.value)} />
                    </div>

                    <div className="form-group full-width">
                      <label>{t('admin_docs.companions', 'برفقة')}</label>
                      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--bg, #fff)' }}>
                        {mockEmployees.filter(e => e.id !== selectedEmpId).map(emp => (
                          <label key={emp.id} style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', margin: 0, fontWeight: 'normal' }}>
                            <input
                              type="checkbox"
                              checked={companions.includes(emp.name)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setCompanions([...companions, emp.name]);
                                } else {
                                  setCompanions(companions.filter(c => c !== emp.name));
                                }
                              }}
                            />
                            {emp.name}
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}

              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={closeForm}>{t('admin_docs.cancel')}</button>
                <button type="submit" className="primary-btn">{t('admin_docs.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hidden printable component that only shows on print */}
      {orderToPrint && (
        <PrintableMissionOrder order={orderToPrint} />
      )}
    </div>
  );
};
