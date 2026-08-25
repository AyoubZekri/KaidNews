import React from 'react';
import { Plus, XCircle, Printer, Edit2, Trash2, Mail, FileText } from 'lucide-react';
import { useCorrespondencesController } from './CorrespondencesController';
import { PrintableCorrespondence } from './PrintableCorrespondence';
import '../MissionOrders/MissionOrdersTab.css'; // Reusing the premium styling

export const CorrespondencesTab: React.FC = () => {
  const {
    t,
    correspondences,
    isAddOpen,
    setIsAddOpen,
    correspondenceToPrint,
    title,
    setTitle,
    subject,
    setSubject,
    handleAddSubmit,
    handlePrint,
    openEdit,
    handleDelete,
    closeForm,
    editingId,
  } = useCorrespondencesController();

  return (
    <div className="mission-orders-tab fade-in">
      <div className="mission-orders-header">
        <h2>{t('admin_docs.correspondences', 'المراسلات')}</h2>
        <button className="primary-btn" onClick={() => setIsAddOpen(true)}>
          <Plus size={18} />
          {t('admin_docs.add_correspondence', 'إضافة مراسلة')}
        </button>
      </div>

      <div className="orders-grid">
        {correspondences.map(corr => (
          <div className="order-card fade-in" key={corr.id} style={{ paddingTop: '20px' }}>
            <div className="order-card-header">
              <div className="order-info-group">
                <div className="order-info" style={{ marginLeft: 0 }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{corr.title}</h3>
                  <span className="order-role" style={{ fontSize: '0.85rem' }}>{t('admin_docs.date_label', 'التاريخ:')} {corr.date}</span>
                </div>
              </div>
              <div className="card-actions" style={{ display: 'flex', gap: '8px' }}>
                <button className="icon-btn tooltip-container" onClick={() => openEdit(corr)} aria-label={t('admin_docs.edit', 'تعديل')} title={t('admin_docs.edit', 'تعديل')}>
                  <Edit2 size={20} />
                </button>
                <button className="icon-btn tooltip-container" style={{ color: '#e74c3c' }} onClick={() => handleDelete(corr.id)} aria-label={t('admin_docs.delete', 'حذف')} title={t('admin_docs.delete', 'حذف')}>
                  <Trash2 size={20} />
                </button>
                <button className="icon-btn print-btn tooltip-container" onClick={() => handlePrint(corr)} aria-label={t('admin_docs.print', 'طباعة')} title={t('admin_docs.print', 'طباعة')}>
                  <Printer size={20} />
                </button>
              </div>
            </div>
            
            <div className="order-card-body">
              <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                <div className="info-icon bg-gray-light"><FileText size={16} /></div>
                <div className="info-content">
                  <span className="info-label">{t('admin_docs.subject', 'الموضوع')}</span>
                  <span className="info-value" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                    {corr.subject}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {correspondences.length === 0 && (
          <div className="no-orders-message">
            {t('admin_docs.no_correspondences', 'لا توجد مراسلات حالياً')}
          </div>
        )}
      </div>

      {isAddOpen && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <form onSubmit={handleAddSubmit}>
              <div className="modal-header">
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {editingId ? <><Edit2 size={20} color="#EF4444" /> {t('admin_docs.edit_correspondence', 'تعديل المراسلة')}</> : <><Plus size={20} color="#EF4444" /> {t('admin_docs.add_correspondence', 'إضافة مراسلة جديدة')}</>}
                </h3>
                <button type="button" className="close-btn" onClick={closeForm}>
                  <XCircle size={20} />
                </button>
              </div>
              <div className="modal-body form-grid">
                <div className="form-group full-width">
                  <label>{t('admin_docs.title', 'عنوان')}</label>
                  <input type="text" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                
                <div className="form-group full-width">
                  <label>{t('admin_docs.subject', 'الموضوع')}</label>
                  <textarea 
                    value={subject} 
                    onChange={e => setSubject(e.target.value)} 
                    required 
                    rows={6}
                    className="form-control"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={closeForm}>{t('admin_docs.cancel', 'إلغاء')}</button>
                <button type="submit" className="primary-btn">{t('admin_docs.save', 'حفظ')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hidden printable component that only shows on print */}
      {correspondenceToPrint && (
        <PrintableCorrespondence corr={correspondenceToPrint} />
      )}
    </div>
  );
};
