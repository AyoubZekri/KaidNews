import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Building2, Phone, PersonStanding, CalendarClock, ListChecks, LayoutList } from 'lucide-react';
import type { Task } from './DailyTasksController';

interface ViewDetailsDialogProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
}

export const ViewDetailsDialog: React.FC<ViewDetailsDialogProps> = ({ isOpen, onClose, task }) => {
  const { t } = useTranslation();
  if (!isOpen || !task) return null;

  const getExecutionInfo = (cls: string) => {
    if (cls === 'internal') return { text: t('daily_tasks.internal'), icon: <Building2 size={14} />, color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)' };
    if (cls === 'phone') return { text: t('daily_tasks.phone'), icon: <Phone size={14} />, color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.3)' };
    if (cls === 'field') return { text: t('daily_tasks.field'), icon: <PersonStanding size={14} />, color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)', border: 'rgba(59, 130, 246, 0.3)' };
    return { text: cls, icon: <LayoutList size={14} />, color: '#6B7280', bg: 'rgba(107, 114, 128, 0.15)', border: 'rgba(107, 114, 128, 0.3)' };
  };

  const getRecurrenceText = (rec: string) => {
    if (rec === 'always') return t('daily_tasks.always');
    if (rec === 'today_only') return t('daily_tasks.today_only');
    if (rec === 'period') return t('daily_tasks.period');
    return rec;
  };

  return (
    <div className="task-dialog-overlay" onClick={onClose} style={{ backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0, 0, 0, 0.6)' }}>
      <div className="task-dialog details-view-dialog" onClick={(e) => e.stopPropagation()} dir="rtl" style={{ maxWidth: '600px', borderRadius: '24px', padding: 0, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', fontFamily: 'var(--sans)' }}>
        <div className="task-dialog-header" style={{ background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', padding: '24px 32px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LayoutList size={20} color="white" />
            </div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{t('daily_tasks.task_details')}</h2>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.2)', border: 'none', color: 'white', cursor: 'pointer', padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}>
            <X size={20} />
          </button>
        </div>
        
        <div style={{ padding: '24px 32px' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text)', marginBottom: '20px', fontWeight: 700, lineHeight: 1.5 }}>
            {task.title}
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {task.detailsList.map((detail, index) => {
              const execInfo = getExecutionInfo(detail.classification);
              return (
                <div key={detail.id} style={{
                  background: 'var(--bg-muted, #f8fafc)',
                  border: '1px solid var(--border, #e2e8f0)',
                  borderRadius: '16px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  position: 'relative'
                }}>
                  <div className="detail-header-left">
                    <span className="detail-number" style={{ color: '#9CA3AF', fontSize: '0.85rem', fontWeight: 700 }}>{t('daily_tasks.detail')} #{index + 1}</span>
                    <h3 className="detail-title" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text, #1e293b)', margin: '4px 0' }}>{detail.title}</h3>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ 
                      backgroundColor: execInfo.bg, 
                      color: execInfo.color,
                      border: `1px solid ${execInfo.border}`,
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      {execInfo.icon} {execInfo.text}
                    </span>
                    <span style={{
                      backgroundColor: 'rgba(107, 114, 128, 0.1)',
                      color: '#4B5563',
                      border: '1px solid rgba(107, 114, 128, 0.2)',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <CalendarClock size={14} />
                      {getRecurrenceText(detail.recurrenceType)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="form-actions" style={{ padding: '20px 32px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', background: 'var(--bg-muted, #f8fafc)', marginTop: '24px' }}>
          <button 
            type="button" 
            className="btn-submit"
            onClick={onClose} 
            style={{ 
              background: '#E5E7EB', 
              color: '#374151', 
              border: 'none', 
              padding: '12px 32px', 
              borderRadius: '12px', 
              fontWeight: 700, 
              fontSize: '1rem', 
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#D1D5DB'} 
            onMouseOut={(e) => e.currentTarget.style.background = '#E5E7EB'}
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
