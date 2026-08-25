import React from 'react';
import type { Correspondence } from './CorrespondencesController';
import { useTranslation } from 'react-i18next';

interface Props {
  corr: Correspondence;
}

export const PrintableCorrespondence: React.FC<Props> = ({ corr }) => {
  const { t } = useTranslation();
  return (
    <div className="printable-document">
      <div className="print-header">
        <div className="print-company-info">
          <h2>{t('admin_docs.company_name', 'مؤسسة كايد الإخبارية')}</h2>
          <p>{t('admin_docs.hq_admin', 'المقر الرئيسي - الإدارة العامة')}</p>
        </div>
        <div className="print-logo" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>ق</div>
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>القائد NEWS</span>
        </div>
        <div className="print-date-info">
          <p><strong>{t('admin_docs.date_label', 'التاريخ:')}</strong> {corr.date}</p>
          <p><strong>{t('admin_docs.reference_number', 'الرقم المرجعي:')}</strong> {corr.id.substring(2, 8).toUpperCase()}</p>
        </div>
      </div>

      <div className="print-title">
        <h1>{corr.title}</h1>
      </div>

      <div className="print-content" style={{ marginTop: '40px', fontSize: '14pt', lineHeight: '1.8' }}>
        <p style={{ whiteSpace: 'pre-wrap', textAlign: 'justify' }}>
          {corr.subject}
        </p>
      </div>

      <div className="print-footer" style={{ marginTop: '80px', display: 'flex', justifyContent: 'space-between', padding: '0 40px' }}>
        <div className="signature-box" style={{ textAlign: 'center' }}>
          <h4>{t('admin_docs.signature_concerned', 'توقيع المعني')}</h4>
          <div className="signature-line" style={{ width: '200px', borderBottom: '1px solid #000', margin: '40px auto 0' }}></div>
        </div>
        <div className="signature-box" style={{ textAlign: 'center' }}>
          <h4>{t('admin_docs.signature_admin', 'ختم وتوقيع الإدارة')}</h4>
          <div className="signature-line" style={{ width: '200px', borderBottom: '1px solid #000', margin: '40px auto 0' }}></div>
        </div>
      </div>
      
      {/* Hide the normal UI when printing */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable-document, .printable-document * {
              visibility: visible;
            }
            .printable-document {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 20mm;
              direction: rtl;
            }
            .print-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .print-logo img {
              height: 80px;
            }
            .print-title {
              text-align: center;
              margin: 40px 0;
            }
            .print-title h1 {
              font-size: 24pt;
              font-weight: bold;
              text-decoration: underline;
            }
          }
        `}
      </style>
    </div>
  );
};
