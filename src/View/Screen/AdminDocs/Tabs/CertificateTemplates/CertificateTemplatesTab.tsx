import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, XCircle, FileImage } from 'lucide-react';
import { useCertificateTemplatesController, type CertificateTemplate } from './CertificateTemplatesController';
import { TemplateEditorDialog } from './TemplateEditorDialog';
import '../MissionOrders/MissionOrdersTab.css'; // Reusing existing styling

export const CertificateTemplatesTab: React.FC = () => {
  const {
    t,
    templates,
    isEditorOpen,
    name, setName,
    image, setImage,
    handleSave,
    openEdit,
    openAdd,
    handleDelete,
    closeEditor,
    editingId,
  } = useCertificateTemplatesController();

  const [viewTemplate, setViewTemplate] = useState<CertificateTemplate | null>(null);

  return (
    <div className="mission-orders-tab fade-in">
      <div className="mission-orders-header" style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', color: '#0f172a', marginBottom: '8px' }}>{t('admin_docs.certificate_templates', 'قوالب الشهادات')}</h2>
        </div>
        <button 
          className="primary-btn" 
          onClick={openAdd}
          style={{ 
            background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', 
            border: 'none', 
            padding: '10px 20px', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 'bold',
          }}
        >
          <Plus size={18} />
          {t('admin_docs.add_template', 'إضافة قالب جديد')}
        </button>
      </div>

      <div className="orders-grid">
        {templates.map(template => (
          <div className="order-card fade-in" key={template.id} style={{ paddingTop: '20px' }}>
            <div className="order-card-header">
              <div className="order-info-group">
                <div className="order-info" style={{ marginLeft: 0 }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{template.name}</h3>
                </div>
              </div>
              <div className="card-actions" style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="icon-btn tooltip-container" 
                  onClick={() => setViewTemplate(template)} 
                  aria-label="عرض القالب" 
                  title="عرض القالب"
                  style={{ color: '#3b82f6' }}
                >
                  <Eye size={20} />
                </button>
                <button 
                  className="icon-btn tooltip-container" 
                  onClick={() => openEdit(template)} 
                  aria-label={t('admin_docs.edit', 'تعديل')} 
                  title={t('admin_docs.edit', 'تعديل')}
                >
                  <Edit2 size={20} />
                </button>
                <button 
                  className="icon-btn tooltip-container" 
                  style={{ color: '#e74c3c' }} 
                  onClick={() => handleDelete(template.id)} 
                  aria-label={t('admin_docs.delete', 'حذف')} 
                  title={t('admin_docs.delete', 'حذف')}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {templates.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#666' }}>
            {t('admin_docs.no_templates', 'لا توجد قوالب حالياً')}
          </div>
        )}
      </div>

      {/* Template Viewer Dialog */}
      {viewTemplate && (
        <div className="modal-overlay fade-in" onClick={() => setViewTemplate(null)} style={{ zIndex: 9999 }}>
          <div className="modal-content large" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', padding: '0', overflow: 'hidden', borderRadius: '12px' }}>
            <div className="modal-header" style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                  <FileImage size={20} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>{viewTemplate.name}</h3>
              </div>
              <button className="close-btn" onClick={() => setViewTemplate(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <XCircle size={24} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '24px', background: '#f8fafc', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {viewTemplate.image ? (
                <img src={viewTemplate.image} alt={viewTemplate.name} style={{ maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
              ) : (
                <div style={{ padding: '40px', color: '#94a3b8', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                  <FileImage size={48} />
                  <span>لا توجد صورة لهذا القالب</span>
                </div>
              )}
            </div>
            <div className="modal-footer" style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="secondary-btn" onClick={() => setViewTemplate(null)}>{t('admin_docs.close', 'إغلاق')}</button>
            </div>
          </div>
        </div>
      )}

      {isEditorOpen && (
        <TemplateEditorDialog 
          name={name}
          setName={setName}
          image={image}
          setImage={setImage}
          handleSave={handleSave}
          closeEditor={closeEditor}
          isEditing={!!editingId}
        />
      )}
    </div>
  );
};


