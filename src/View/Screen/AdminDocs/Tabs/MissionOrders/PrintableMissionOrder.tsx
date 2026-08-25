import React from 'react';
import type { MissionOrder } from './MissionOrdersController';
import './PrintableMissionOrder.css';
import '../ExitPermits/PrintableExitPermit.css'; // For legacy layout classes
// Logo import removed for now

interface Props {
  order: MissionOrder;
}

export const PrintableMissionOrder: React.FC<Props> = ({ order }) => {
  // Current date for signature
  const today = new Date();
  const dateString = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
  
  // Random order number for mockup
  const orderNumber = `01 م.ق.إ/${String(today.getFullYear()).slice(-2)}`;

  if (order.documentType !== 'mission_assignment') {
    return (
      <div id="print-root-exit">
        <div className="printable-exit-container">
          
          <div className="exit-print-header">
            <div className="exit-header-right">
              <span className="exit-num-label">رقم:</span> <span dir="ltr" className="exit-num-val">{orderNumber}</span>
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
              الوادي في: <span dir="ltr" style={{ fontWeight: 'bold' }}>{dateString}</span>
            </div>
          </div>

          <div className="exit-title-wrapper">
            <h1 className="exit-title">أمر بمهمة</h1>
          </div>

          <div className="exit-content">
            <p className="exit-intro">
              إن السيد المدير العام لجريدة القائد نيوز يأمر :
            </p>

            <div className="exit-fields-grid">
              <div className="exit-row">
                <span className="exit-label">السيـــــــــــــــــد(ة)</span>
                <span className="exit-colon">:</span>
                <span className="exit-value"><strong>{order.employeeName}</strong></span>
              </div>
              
              <div className="exit-row">
                <span className="exit-label">الرتبة و الوظيفة</span>
                <span className="exit-colon">:</span>
                <span className="exit-value"><strong>{order.role}</strong></span>
              </div>
              
              <div className="exit-row">
                <span className="exit-label">الوجهة</span>
                <span className="exit-colon">:</span>
                <span className="exit-value"><strong>{order.destination}</strong></span>
              </div>
              
              <div className="exit-row">
                <span className="exit-label">الغرض من المهمة</span>
                <span className="exit-colon">:</span>
                <span className="exit-value"><strong>{order.purpose}</strong></span>
              </div>

              <div className="exit-row inline-row">
                <span className="exit-label">تاريخ الانطلاق</span>
                <span className="exit-colon">:</span>
                <span className="exit-value short-val"><strong>{order.departureDate}</strong></span>
                
                <span className="exit-label-inner">تاريخ العودة</span>
                <span className="exit-colon">:</span>
                <span className="exit-value short-val"><strong>{order.returnDate}</strong></span>
              </div>
              
              <div className="exit-row">
                <span className="exit-label">وسيلة النقـــــل</span>
                <span className="exit-colon">:</span>
                <span className="exit-value"><strong>{order.transportMeans} {order.registrationNumber ? `(${order.registrationNumber})` : ''}</strong></span>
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
  }

  return (
    <div id="print-root">
      <div className="printable-container mission-order-layout">
        
        {/* Header */}
        <div className="print-mo-header">
          <div className="header-stripes right-stripes">
            <div className="stripe"></div>
            <div className="stripe"></div>
            <div className="stripe"></div>
            <div className="stripe"></div>
          </div>
          
          <div className="header-logo">
            <div className="logo-text-large">KAID</div>
            <div className="logo-text-small">مجمع القائد للإعلام</div>
          </div>

          <div className="header-stripes left-stripes">
            <div className="stripe"></div>
            <div className="stripe"></div>
            <div className="stripe"></div>
            <div className="stripe"></div>
          </div>
        </div>
        
        <div className="print-mo-meta">
          <div className="meta-date">الوادي في: <span className="red-text">{dateString}</span></div>
          <div className="meta-number">رقم: <span className="red-text" dir="ltr">{orderNumber}</span></div>
        </div>

        {/* Title */}
        <div className="print-mo-title">
          <h1>{order.documentType === 'mission_assignment' ? 'تكليف بمهمة' : 'أمر بمهمة'}</h1>
          <h2>ORDRE DE MISSION</h2>
        </div>

        {/* Intro */}
        <div className="print-mo-intro">
          {order.documentType === 'mission_assignment' ? 'المدير العام لجريدة القائد نيوز يكلف :' : 'المدير العام لجريدة القائد نيوز يأمر :'}
        </div>

        {/* Main Body */}
        <div className="print-mo-body">
          <div className="photo-box">
             {/* Placeholder for employee photo */}
          </div>
          <div className="details-table">
            <div className="detail-row">
              <div className="detail-label">الاســـــــــــــم<br/>واللقـــــــــــب:</div>
              <div className="detail-value">{order.employeeName}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">بصفتــــــــــــه:</div>
              <div className="detail-value">{order.role}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">بالتنقـــــــــــــل<br/>إلـــــــــــــــى :</div>
              <div className="detail-value">{order.destination}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">للقيــــــــــــام<br/>بــــــــــــــ :</div>
              <div className="detail-value">{order.purpose}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">مــــــــــــــــــن :</div>
              <div className="detail-value">{order.departureDate}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">إلـــــــــــــــــى :</div>
              <div className="detail-value">{order.returnDate}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">وسيلـــــــــة النقل<br/>المستعملـــة :</div>
              <div className="detail-value">{order.transportMeans} {order.registrationNumber ? ` - ${order.registrationNumber}` : ''}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">العنـــــــــــوان:</div>
              <div className="detail-value">{order.address}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">برفقــــــــــــــــة :</div>
              <div className="detail-value">{order.companions?.join('، ')}</div>
            </div>
          </div>
        </div>

        {/* Notice */}
        <div className="print-mo-notice">
          الرجاء من السلطات العسكرية والمدنية تسهيل مهمة حامل هذه الوثيقة
        </div>

        {/* Signature */}
        <div className="print-mo-signature">
          المدير العام
        </div>

        {/* Footer */}
        <div className="print-mo-footer">
          <div className="footer-right">
            <p>يومية وطنية تصدر عن مجمع القائد للإعلام</p>
            <p>الإدارة والتحرير: <span dir="ltr">01er Novembre 1954 El-oued</span></p>
            <p dir="ltr" style={{ textAlign: 'right' }}>Tel. Fax: 032 12 43 53 Mob. 0770 98 80 20</p>
          </div>
          <div className="footer-left" dir="ltr">
            <p>www.kaidnews.dz</p>
            <p>Email: kaid.information@gmail.com</p>
          </div>
        </div>
      </div>
    </div>
  );
};
