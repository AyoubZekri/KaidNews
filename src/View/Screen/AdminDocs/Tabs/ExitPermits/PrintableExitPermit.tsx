import React from 'react';
import type { ExitPermit } from './ExitPermitsController';
import './PrintableExitPermit.css';

interface Props {
  permit: ExitPermit;
}

export const PrintableExitPermit: React.FC<Props> = ({ permit }) => {
  // Format the date (assuming permit.date is YYYY-MM-DD)
  const parts = permit.date.split('-');
  const formattedDate = parts.length === 3 ? `${parts[2]} ${getMonthName(parts[1])} ${parts[0]}` : permit.date;
  const headerDate = parts.length === 3 ? `${parts[0]}/${parts[1]}/${parts[2]}` : permit.date;
  
  // Random permit number for mockup
  const permitNumber = `005 / م.ق.إ / 25`;

  return (
    <div id="print-root-exit">
      <div className="printable-exit-container">
        
        <div className="exit-print-header">
          <div className="exit-header-right">
            <span className="exit-num-label">رقم:</span> <span dir="ltr" className="exit-num-val">{permitNumber}</span>
          </div>
          <div className="exit-header-center">
            <div className="exit-logo-placeholder">
              <span className="exit-logo-text">القائد</span>
              <span className="exit-logo-sub">NEWS</span>
              <div className="exit-logo-tagline">يومية وطنية شاملة</div>
              <div className="exit-logo-tagline-red">إخبارية تقودك إلى الحقيقة</div>
            </div>
          </div>
          <div className="exit-header-left">
            الوادي في: <span dir="ltr" style={{ fontWeight: 'bold' }}>{headerDate}</span>
          </div>
        </div>

        <div className="exit-title-wrapper">
          <h1 className="exit-title">رخصة خروج</h1>
        </div>

        <div className="exit-content">
          <p className="exit-intro">
            إن السيد المدير العام لجريدة القائد نيوز يرخص لـ :
          </p>

          <div className="exit-fields-grid">
            <div className="exit-row">
              <span className="exit-label">السيـــــــــــــــــد(ة)</span>
              <span className="exit-colon">:</span>
              <span className="exit-value"><strong>{permit.employeeName}</strong></span>
            </div>
            
            <div className="exit-row">
              <span className="exit-label">الرتبة و الوظيفة</span>
              <span className="exit-colon">:</span>
              <span className="exit-value"><strong>{permit.role}</strong></span>
            </div>
            
            <div className="exit-row inline-row">
              <span className="exit-label">للخروج من الساعة</span>
              <span className="exit-colon">:</span>
              <span className="exit-value short-val"><strong>{permit.exitTime}</strong></span>
              
              <span className="exit-label-inner">إلى الساعة</span>
              <span className="exit-colon">:</span>
              <span className="exit-value short-val"><strong>{permit.returnTime}</strong></span>
              
              <span className="exit-label-inner" style={{ marginRight: '10px' }}>يوم <strong>{formattedDate}</strong></span>
            </div>
            
            <div className="exit-row">
              <span className="exit-label">سبب الخــــــــــــروج</span>
              <span className="exit-colon">:</span>
              <span className="exit-value"><strong>{permit.reason}</strong></span>
            </div>
          </div>
        </div>

        <div className="exit-signatures">
          <div className="exit-sign-right">
            المعنــــــي
          </div>
          <div className="exit-sign-left">
            عن / المدير
          </div>
        </div>

      </div>
    </div>
  );
};

function getMonthName(month: string) {
  const months = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return months[parseInt(month, 10) - 1] || month;
}
