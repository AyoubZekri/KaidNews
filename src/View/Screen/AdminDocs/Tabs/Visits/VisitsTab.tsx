import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Calendar, Clock, User, FileText, CheckCircle, XCircle, Clock3, ChevronDown, Check, CalendarDays } from 'lucide-react';
import { useVisitsController, type Visit } from './VisitsController';
import '../MissionOrders/MissionOrdersTab.css'; // Reusing base styling from MissionOrdersTab but overriding for premium look
import { DateInput } from '../../../../shared/DateInput';

export const VisitsTab: React.FC = () => {
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const {
    t,
    visits,
    isEditorOpen,
    visitorName, setVisitorName,
    visitDate, setVisitDate,
    visitTime, setVisitTime,
    reason, setReason,
    handleSave,
    openEdit,
    openAdd,
    handleDelete,
    changeStatus,
    closeEditor,
    editingId,
  } = useVisitsController();

  const getStatusConfig = (visitStatus: Visit['status']) => {
    switch (visitStatus) {
      case 'scheduled': return { color: '#3b82f6', bg: '#eff6ff', icon: Calendar, label: t('admin_docs.visit_scheduled', 'مجدول') };
      case 'completed': return { color: '#10b981', bg: '#ecfdf5', icon: CheckCircle, label: t('admin_docs.visit_completed', 'تمت') };
      case 'cancelled': return { color: '#ef4444', bg: '#fef2f2', icon: XCircle, label: t('admin_docs.visit_cancelled', 'ملغاة') };
      default: return { color: '#f59e0b', bg: '#fffbeb', icon: Clock3, label: t('admin_docs.visit_pending', 'قيد الانتظار') };
    }
  };

  const renderStatusBadge = (visitStatus: Visit['status']) => {
    const config = getStatusConfig(visitStatus);
    const StatusIcon = config.icon;
    return (
      <span style={{ 
        display: 'inline-flex', alignItems: 'center', gap: '6px', 
        background: config.bg, color: config.color, 
        padding: '6px 12px', borderRadius: '20px', 
        fontSize: '0.85rem', fontWeight: '600',
        border: `1px solid ${config.color}30`
      }}>
        <StatusIcon size={14} />
        {config.label}
      </span>
    );
  };

  return (
    <div className="visits-tab-container fade-in">
      {openDropdownId && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 40 }}
          onClick={() => setOpenDropdownId(null)}
        />
      )}
      
      {/* Header Section */}
      <div className="mission-orders-header" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', color: '#0f172a', marginBottom: '4px' }}>{t('admin_docs.visits_title', 'سجل الزيارات والمواعيد')}</h2>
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
            color: 'white',
            cursor: 'pointer'
          }}
        >
          <Plus size={18} />
          {t('admin_docs.add_new_visit', 'إضافة موعد جديد')}
        </button>
      </div>

      {/* Grid Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
        {visits.map(visit => {
          const config = getStatusConfig(visit.status);
          return (
            <div 
              key={visit.id} 
              className="fade-in"
              style={{ 
                background: 'white', borderRadius: '12px', padding: '16px',
                boxShadow: '0 4px 12px -2px rgba(0, 0, 0, 0.05), 0 2px 8px -2px rgba(0, 0, 0, 0.02)',
                border: '1px solid #f1f5f9',
                transition: 'all 0.2s ease', position: 'relative', display: 'flex', flexDirection: 'column'
              }}
              onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'}
              onMouseOut={(e) => e.currentTarget.style.boxShadow = '0 4px 12px -2px rgba(0, 0, 0, 0.05), 0 2px 8px -2px rgba(0, 0, 0, 0.02)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '50%', border: '1px solid #e2e8f0' }}>
                    <User size={24} color="#64748b" />
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', color: '#1e293b', fontWeight: 'bold' }}>{visit.visitorName}</h3>
                    {renderStatusBadge(visit.status)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => openEdit(visit)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '8px', color: '#475569', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.color = '#3b82f6'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }} title={t('admin_docs.edit', 'تعديل')}>
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(visit.id)} style={{ background: '#fef2f2', border: 'none', padding: '8px', borderRadius: '8px', color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#dc2626'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }} title={t('admin_docs.delete', 'حذف')}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#f8fafc', padding: '12px', borderRadius: '10px', marginBottom: '12px' }}>
                <div>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>
                    <Calendar size={14} /> {t('admin_docs.date_label', 'التاريخ:')}
                  </span>
                  <span style={{ fontWeight: '600', color: '#334155' }}>
                    {visit.visitDate ? new Intl.DateTimeFormat('ar-DZ-u-nu-latn').format(new Date(visit.visitDate)) : '-'}
                  </span>
                </div>
                <div>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>
                    <Clock size={14} /> {t('admin_docs.time_label', 'الوقت:')}
                  </span>
                  <span style={{ fontWeight: '600', color: '#334155' }}>
                    {visit.visitTime || '-'}
                  </span>
                </div>
              </div>

              <div style={{ flexGrow: 1, marginBottom: '16px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#64748b', marginBottom: '6px' }}>
                  <FileText size={14} /> {t('admin_docs.visit_reason', 'سبب الزيارة')}
                </span>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#475569', lineHeight: '1.5', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                  {visit.reason || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>{t('admin_docs.no_visit_reason', 'لا يوجد سبب مسجل')}</span>}
                </p>
              </div>

              {/* Status Dropdown */}
              <div style={{ position: 'relative', zIndex: openDropdownId === visit.id ? 50 : 1, marginTop: 'auto' }}>
                <div 
                  onClick={() => setOpenDropdownId(openDropdownId === visit.id ? null : visit.id)}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'white', border: openDropdownId === visit.id ? `2px solid ${config.color}` : '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '500' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: config.color }}>
                    <config.icon size={18} />
                    <span>{config.label}</span>
                  </div>
                  <ChevronDown size={20} color="#94a3b8" style={{ transform: openDropdownId === visit.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </div>

                {openDropdownId === visit.id && (
                  <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: '8px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden', zIndex: 100, animation: 'fadeInUp 0.2s ease-out forwards' }}>
                    {['scheduled', 'pending', 'cancelled', 'completed'].map((statusOption) => {
                      const optionConfig = getStatusConfig(statusOption as Visit['status']);
                      const isSelected = visit.status === statusOption;
                      return (
                        <div 
                          key={statusOption}
                          onClick={() => { changeStatus(visit.id, statusOption as Visit['status']); setOpenDropdownId(null); }} 
                          style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', background: isSelected ? optionConfig.bg : 'white', transition: 'background 0.2s' }}
                          onMouseOver={(e) => !isSelected && (e.currentTarget.style.background = '#f8fafc')}
                          onMouseOut={(e) => !isSelected && (e.currentTarget.style.background = 'white')}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: optionConfig.color }}>
                            <optionConfig.icon size={18} /> 
                            <span style={{ fontWeight: '600' }}>{optionConfig.label}</span>
                          </div>
                          {isSelected && <Check size={18} color={optionConfig.color} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visits.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', background: 'white', borderRadius: '16px', border: '1px dashed #cbd5e1', marginTop: '24px' }}>
          <div style={{ background: '#f1f5f9', padding: '20px', borderRadius: '50%', marginBottom: '16px' }}>
            <CalendarDays size={48} color="#94a3b8" />
          </div>
          <h3 style={{ fontSize: '1.2rem', color: '#475569', marginBottom: '8px' }}>{t('admin_docs.no_visits', 'لا توجد زيارات أو مواعيد')}</h3>
          <p style={{ color: '#94a3b8', margin: 0 }}>{t('admin_docs.add_visit_to_start', 'قم بإضافة موعد جديد للبدء في تتبع الزيارات')}</p>
        </div>
      )}

      {/* Modern Modal Editor */}
      {isEditorOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={closeEditor}>
          <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '550px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }} onClick={e => e.stopPropagation()}>
            <form onSubmit={handleSave}>
              <div style={{ background: '#f8fafc', padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {editingId ? <><Edit2 size={20} color="#EF4444" /> {t('admin_docs.edit_visit', 'تعديل الموعد')}</> : <><Plus size={20} color="#EF4444" /> {t('admin_docs.add_new_visit', 'إضافة موعد جديد')}</>}
                </h3>
                <button type="button" onClick={closeEditor} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }} onMouseOver={e => e.currentTarget.style.color = '#ef4444'} onMouseOut={e => e.currentTarget.style.color = '#94a3b8'}>
                  <XCircle size={24} />
                </button>
              </div>
              
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.visitor_name', 'اسم الزائر *')}</label>
                  <input type="text" value={visitorName} onChange={e => setVisitorName(e.target.value)} required placeholder={t('admin_docs.visitor_name_placeholder', 'أدخل اسم الزائر رباعياً...')} style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem', transition: 'border-color 0.2s', outline: 'none' }} onFocus={e => e.currentTarget.style.borderColor = '#3b82f6'} onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                </div>
                
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.visit_date', 'تاريخ الزيارة *')}</label>
                    <DateInput type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none' }} onFocus={e => e.currentTarget.style.borderColor = '#3b82f6'} onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.visit_time', 'وقت الزيارة *')}</label>
                    <DateInput type="time" value={visitTime} onChange={e => setVisitTime(e.target.value)} required style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none' }} onFocus={e => e.currentTarget.style.borderColor = '#3b82f6'} onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: '#475569', marginBottom: '8px', fontWeight: '600' }}>{t('admin_docs.visit_reason', 'سبب الزيارة')}</label>
                  <textarea 
                    value={reason} 
                    onChange={e => setReason(e.target.value)} 
                    rows={4}
                    placeholder={t('admin_docs.visit_reason_placeholder', 'اكتب سبب الزيارة أو ملاحظات إضافية...')}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem', outline: 'none', resize: 'vertical' }} 
                    onFocus={e => e.currentTarget.style.borderColor = '#3b82f6'} 
                    onBlur={e => e.currentTarget.style.borderColor = '#cbd5e1'}
                  ></textarea>
                </div>
              </div>
              
              <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={closeEditor} style={{ padding: '10px 20px', borderRadius: '8px', background: 'white', border: '1px solid #cbd5e1', color: '#475569', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>{t('admin_docs.cancel', 'إلغاء')}</button>
                <button type="submit" style={{ padding: '10px 24px', borderRadius: '8px', background: '#EF4444', border: 'none', color: 'white', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.3)', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#dc2626'} onMouseOut={e => e.currentTarget.style.background = '#EF4444'}>{t('admin_docs.save_visit', 'حفظ الموعد')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
