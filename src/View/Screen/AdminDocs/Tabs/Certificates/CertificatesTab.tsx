import React from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { useCertificatesController } from './CertificatesController';
import { PrintableCertificate } from './PrintableCertificate';
import { IssueCertificateDialog } from './IssueCertificateDialog';
import '../MissionOrders/MissionOrdersTab.css'; // Reusing existing styling

export const CertificatesTab: React.FC = () => {
  const {
    t,
    templates,
    certificates,
    isAddOpen,
    setIsAddOpen,
    certificateToPrint,
    selectedTemplateId, setSelectedTemplateId,
    nameElement, setNameElement,
    dateElement, setDateElement,
    textElement, setTextElement,
    handleIssueSubmit,
    handlePrint,
    handleDelete,
    closeForm,
  } = useCertificatesController();

  return (
    <div className="mission-orders-tab fade-in">
      <div className="mission-orders-header">
        <h2>{t('admin_docs.certificates', 'الشهادات')}</h2>
        <button className="primary-btn" onClick={() => setIsAddOpen(true)}>
          <Plus size={18} />
          {t('admin_docs.issue_certificate', 'إصدار شهادة')}
        </button>
      </div>

      <div className="orders-grid">
        {certificates.map(cert => (
          <div className="order-card fade-in" key={cert.id} style={{ paddingTop: '20px' }}>
            <div className="order-card-header">
              <div className="order-info-group">
                <div className="order-info" style={{ marginLeft: 0 }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{cert.templateName}</h3>
                  <span className="order-role" style={{ fontSize: '0.85rem' }}>{cert.nameElement.text} - {cert.dateElement.text}</span>
                </div>
              </div>
              <div className="card-actions" style={{ display: 'flex', gap: '8px' }}>
                <button className="icon-btn print-btn tooltip-container" onClick={() => handlePrint(cert)} aria-label={t('admin_docs.print', 'طباعة')} title={t('admin_docs.print', 'طباعة')}>
                  <Printer size={20} />
                </button>
                <button className="icon-btn tooltip-container" style={{ color: '#e74c3c' }} onClick={() => handleDelete(cert.id)} aria-label={t('admin_docs.delete', 'حذف')} title={t('admin_docs.delete', 'حذف')}>
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {certificates.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#666' }}>
            {t('admin_docs.no_certificates', 'لا توجد شهادات مُصدرة')}
          </div>
        )}
      </div>

      {isAddOpen && (
        <IssueCertificateDialog 
          templates={templates}
          selectedTemplateId={selectedTemplateId}
          setSelectedTemplateId={setSelectedTemplateId}
          nameElement={nameElement}
          setNameElement={setNameElement}
          dateElement={dateElement}
          setDateElement={setDateElement}
          textElement={textElement}
          setTextElement={setTextElement}
          handleIssueSubmit={handleIssueSubmit}
          closeForm={closeForm}
        />
      )}

      {/* Hidden printable area */}
      {certificateToPrint && (
        <div style={{ display: 'none' }}>
          <PrintableCertificate cert={certificateToPrint} />
        </div>
      )}
    </div>
  );
};
