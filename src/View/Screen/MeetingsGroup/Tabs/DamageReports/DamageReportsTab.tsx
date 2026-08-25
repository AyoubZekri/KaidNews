import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDamageReportsController } from './DamageReportsController';
import { Plus, Edit2, Trash2, Calendar, CheckCircle, Clock, X, AlertTriangle, Users, Package } from 'lucide-react';
import { CustomDropdown } from '../../../../widget/CustomDropdown';
import './DamageReportsTab.css';

export const DamageReportsTab: React.FC = () => {
  const { t } = useTranslation();
  const {
    reports,
    mockEquipment,
    mockEmployees,
    
    isModalOpen, setIsModalOpen,
    detailsReport, setDetailsReport,
    formData, setFormData,
    
    openAdd,
    openEdit,
    handleSubmit,
    handleDelete,
    approveReport,
    
    addDamagedItem,
    updateDamagedItem,
    removeDamagedItem,
    toggleMember
  } = useDamageReportsController();

  const getEmployeeName = (id: string) => mockEmployees.find(e => e.id === id)?.name || id;
  const getEquipmentName = (id: string) => mockEquipment.find(e => e.id === id)?.name || id;

  return (
    <div style={{ padding: '0px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0, color: '#1e293b', fontSize: '1.5rem', fontWeight: 'bold' }}>
          {t('admin_docs.damage_reports', 'محاضر الإتلاف')}
        </h2>
        <button className="premium-btn" onClick={openAdd}>
          <Plus size={18} />
          إضافة محضر إتلاف
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
        {reports.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#94a3b8', background: 'white', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
            <AlertTriangle size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
            <p>لا توجد محاضر إتلاف حالياً</p>
          </div>
        ) : (
          reports.map(report => (
            <div key={report.id} className="premium-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.9rem' }}>
                  <Calendar size={16} />
                  <span>{report.date}</span>
                </div>
                {!report.isApproved && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => openEdit(report)} className="premium-icon-btn" title={t('admin_docs.edit', 'تعديل')}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(report.id)} className="premium-icon-btn delete" title={t('admin_docs.delete', 'حذف')}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '16px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <button 
                  onClick={() => setDetailsReport(report)}
                  className="premium-btn-outline" 
                  style={{ width: '100%' }}
                >
                  عرض الأعضاء والعتاد
                </button>
              </div>

              {report.isApproved ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 'bold', padding: '12px', background: '#ecfdf5', borderRadius: '12px', justifyContent: 'center' }}>
                  <CheckCircle size={20} /> تم المصادقة من طرف الأعضاء
                </div>
              ) : (
                <button 
                  onClick={() => approveReport(report.id)}
                  className="premium-btn" 
                  style={{ width: '100%' }}
                >
                  <CheckCircle size={18} />
                  المصادقة على المحضر
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="premium-modal-overlay">
          <div className="premium-modal">
            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'white', zIndex: 10 }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>
                {formData.isApproved ? 'عرض محضر إتلاف' : 'إضافة/تعديل محضر إتلاف'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="premium-icon-btn" style={{ background: '#f1f5f9' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#334155' }}>تاريخ المحضر</label>
                  <input
                    type="date"
                    className="premium-input"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#334155' }}>الأعضاء المعنيين</label>
                  <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', maxHeight: '200px', overflowY: 'auto' }}>
                    {mockEmployees.map(emp => (
                      <label key={emp.id} className="checkbox-container">
                        <input
                          type="checkbox"
                          checked={formData.concernedMemberIds.includes(emp.id)}
                          onChange={() => toggleMember(emp.id)}
                        />
                        <span style={{ fontSize: '0.95rem' }}>{emp.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontWeight: '500', color: '#334155', margin: 0 }}>العتاد المتلف</label>
                    <button type="button" onClick={addDamagedItem} className="premium-btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                      <Plus size={14} /> إضافة عتاد
                    </button>
                  </div>
                  
                  {formData.damagedItems.length === 0 ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                      يرجى إضافة العتاد المتلف
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {formData.damagedItems.map((item, index) => (
                        <div key={item.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', position: 'relative', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                          <button 
                            type="button" 
                            onClick={() => removeDamagedItem(index)}
                            style={{ position: 'absolute', top: '12px', left: '12px' }}
                            className="premium-icon-btn delete"
                          >
                            <Trash2 size={16} />
                          </button>

                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '12px', paddingLeft: '32px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>العتاد</label>
                              <select 
                                className="premium-select"
                                value={item.equipmentId}
                                onChange={(e) => updateDamagedItem(index, { equipmentId: e.target.value })}
                                required
                              >
                                <option value="">اختر العتاد...</option>
                                {mockEquipment.map(eq => (
                                  <option key={eq.id} value={eq.id}>{eq.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>الكمية</label>
                              <input 
                                type="number" 
                                min="1"
                                className="premium-input"
                                value={item.quantity}
                                onChange={(e) => updateDamagedItem(index, { quantity: parseInt(e.target.value) || 1 })}
                                required
                              />
                            </div>
                          </div>

                          <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>سبب الإتلاف</label>
                            <input 
                              type="text" 
                              className="premium-input"
                              value={item.reason}
                              onChange={(e) => updateDamagedItem(index, { reason: e.target.value })}
                              required
                              placeholder="مثال: سقوط، كسر، عطل كهربائي..."
                            />
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '4px' }}>ملاحظة (اختياري)</label>
                            <input 
                              type="text" 
                              className="premium-input"
                              value={item.remark}
                              onChange={(e) => updateDamagedItem(index, { remark: e.target.value })}
                              placeholder="ملاحظات إضافية..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                  <button type="submit" className="premium-btn" style={{ flex: 1 }}>حفظ المحضر</button>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="premium-btn-outline" style={{ flex: 1 }}>إلغاء</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailsReport && (
        <div className="premium-modal-overlay">
          <div className="premium-modal" style={{ maxWidth: '500px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'white', zIndex: 10 }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                تفاصيل المحضر
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 'normal' }}>({detailsReport.date})</span>
              </h2>
              <button onClick={() => setDetailsReport(null)} className="premium-icon-btn" style={{ background: '#f1f5f9' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Users size={18} color="#64748b" /> الأعضاء المعنيين:
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {detailsReport.concernedMemberIds.map(id => (
                    <span key={id} style={{ background: '#f1f5f9', color: '#475569', padding: '6px 12px', borderRadius: '12px', fontSize: '0.9rem', fontWeight: '500' }}>
                      {getEmployeeName(id)}
                    </span>
                  ))}
                  {detailsReport.concernedMemberIds.length === 0 && (
                    <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>لا يوجد أعضاء</span>
                  )}
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Package size={18} color="#64748b" /> العتاد المتلف:
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {detailsReport.damagedItems.map(item => (
                    <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '8px', fontSize: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{getEquipmentName(item.equipmentId)}</span>
                        <span style={{ color: '#ef4444', fontSize: '0.9rem', background: '#fef2f2', padding: '4px 8px', borderRadius: '8px' }}>الكمية: {item.quantity}</span>
                      </div>
                      <div style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '4px' }}>
                        <strong>السبب:</strong> {item.reason}
                      </div>
                      {item.remark && (
                        <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                          <strong>ملاحظة:</strong> {item.remark}
                        </div>
                      )}
                    </div>
                  ))}
                  {detailsReport.damagedItems.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                      لا يوجد عتاد مسجل
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
