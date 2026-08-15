import React from 'react';

export const AttendanceTab: React.FC = () => {
  return (
    <div className="hr-tab-content fade-in">
      <h2>الحضور والغياب والتأخر</h2>
      <div className="hr-grid">
        <div className="hr-card">
          <h3>خصم على التأخير</h3>
          <button className="hr-btn danger">تسجيل خصم</button>
        </div>
        <div className="hr-card">
          <h3>غياب بي مبرر خصم يوم</h3>
          <button className="hr-btn outline">تسجيل غياب مبرر</button>
        </div>
        <div className="hr-card">
          <h3>غياب غير مبرر خصم يومين</h3>
          <button className="hr-btn danger">تسجيل غياب غير مبرر</button>
        </div>
        <div className="hr-card">
          <h3>تبرير الغياب والتأخر مباشرة</h3>
          <button className="hr-btn">إضافة تبرير</button>
        </div>
        <div className="hr-card">
          <h3>النتائج ترتبط مع المالية والمحاسبة</h3>
          <p>يتم تحويل البيانات للإدارة المالية.</p>
        </div>
        <div className="hr-card">
          <h3>قيمة الخصم في اليوم والساعة</h3>
          <button className="hr-btn outline">إعدادات الخصم</button>
        </div>
        <div className="hr-card">
          <h3>مراجعة التبرير نعم لا</h3>
          <div className="hr-actions">
            <button className="hr-btn success">قبول</button>
            <button className="hr-btn danger">رفض</button>
          </div>
        </div>
      </div>
    </div>
  );
};
