import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, FileText, FileSearch, Send, CheckCircle, XCircle } from 'lucide-react';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import './AttendanceTab.css';

interface AttendanceRecord {
  id: string;
  type: 'absence' | 'delay';
  employeeName: string;
  // Absence specifics
  startDate?: string;
  endDate?: string;
  absenceDays?: number;
  // Delay specifics
  date?: string;
  delayHours?: number;
  // Justification
  status: 'justified' | 'unjustified' | 'pending';
  justificationType?: 'text' | 'document' | 'none';
  justificationText?: string;
  justificationFileName?: string;
}

const mockRecords: AttendanceRecord[] = [
  {
    id: '1',
    type: 'absence',
    employeeName: 'أحمد محمود',
    startDate: '2026-08-10',
    endDate: '2026-08-12',
    absenceDays: 3,
    status: 'pending',
    justificationType: 'document',
    justificationFileName: 'شهادة_طبية.pdf',
  },
  {
    id: '2',
    type: 'delay',
    employeeName: 'سارة خالد',
    date: '2026-08-14',
    delayHours: 2.5,
    status: 'unjustified',
    justificationType: 'none',
  },
  {
    id: '3',
    type: 'absence',
    employeeName: 'يوسف جمال',
    startDate: '2026-08-01',
    endDate: '2026-08-01',
    absenceDays: 1,
    status: 'justified',
    justificationType: 'text',
    justificationText: 'عطل طارئ في السيارة منعني من الوصول.',
  }
];

export const AttendanceTab: React.FC = () => {
  const { t } = useTranslation();
  const [records, setRecords] = useState<AttendanceRecord[]>(mockRecords);
  const [filterType, setFilterType] = useState<'all' | 'absence' | 'delay'>('all');
  const [activeJustification, setActiveJustification] = useState<AttendanceRecord | null>(null);

  const filteredRecords = records.filter(r => {
    if (filterType === 'all') return true;
    return r.type === filterType;
  });

  const handleStatusChange = (id: string, newStatus: 'justified' | 'unjustified') => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    setActiveJustification(null);
  };

  const requestJustification = (id: string) => {
    // In a real app, this sends a notification/request to the employee
    alert(t('hr_attendance.request_sent'));
    setRecords(prev => prev.map(r => r.id === id ? { ...r, status: 'pending' } : r));
  };

  return (
    <div className="attendance-container fade-in">
      <div className="attendance-header">
        <h2>{t('hr_attendance.title')}</h2>
        <div className="filter-group">
          <label>{t('hr_attendance.show')}</label>
          <div style={{ width: '180px', zIndex: 50 }}>
            <CustomDropdown
              value={filterType}
              onChange={(val) => setFilterType(val as any)}
              options={[
                { value: 'all', label: t('hr_attendance.all') },
                { value: 'absence', label: t('hr_attendance.absence_only') },
                { value: 'delay', label: t('hr_attendance.delay_only') },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="attendance-table-wrapper">
        <table className="attendance-table">
          <thead>
            <tr>
              <th>{t('hr_attendance.employee')}</th>
              <th>{t('hr_attendance.type')}</th>
              <th>{t('hr_attendance.details')}</th>
              <th>{t('hr_attendance.justification_status')}</th>
              <th>{t('hr_attendance.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.length > 0 ? filteredRecords.map(record => (
              <tr key={record.id}>
                <td style={{ fontWeight: 600 }}>{record.employeeName}</td>
                <td>
                  <span className={`type-badge ${record.type}`}>
                    {record.type === 'absence' ? t('hr_attendance.absence') : t('hr_attendance.delay')}
                  </span>
                </td>
                <td>
                  <div className="details-cell">
                    {record.type === 'absence' ? (
                      <>
                        <span className="details-date">{t('hr_attendance.from')} {record.startDate} {t('hr_attendance.to')} {record.endDate}</span>
                        <span className="details-duration">{t('hr_attendance.duration')} {record.absenceDays} {t('hr_attendance.days')}</span>
                      </>
                    ) : (
                      <>
                        <span className="details-date">{record.date}</span>
                        <span className="details-duration">{t('hr_attendance.delay')}: {record.delayHours} {t('hr_attendance.hours')}</span>
                      </>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${record.status}`}>
                    {record.status === 'justified' && t('hr_attendance.justified')}
                    {record.status === 'unjustified' && t('hr_attendance.unjustified')}
                    {record.status === 'pending' && t('hr_attendance.pending')}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    {/* If there is a justification submitted, show 'View' button */}
                    {(record.justificationType === 'text' || record.justificationType === 'document') && (
                      <button className="action-btn view" title={t('hr_attendance.view_justification')} onClick={() => setActiveJustification(record)}>
                        <FileSearch size={18} />
                      </button>
                    )}

                    {/* If no justification requested or submitted, show 'Request' button */}
                    {record.status === 'unjustified' && record.justificationType === 'none' && (
                      <button className="action-btn request" title={t('hr_attendance.request_justification')} onClick={() => requestJustification(record.id)}>
                        <Send size={18} />
                      </button>
                    )}

                    {/* Quick Approve/Reject buttons if pending */}
                    {record.status === 'pending' && (
                      <>
                        <button className="action-btn approve outline" title={t('hr_attendance.approve')} onClick={() => handleStatusChange(record.id, 'justified')}>
                          <CheckCircle size={18} />
                        </button>
                        <button className="action-btn reject outline" title={t('hr_attendance.reject')} onClick={() => handleStatusChange(record.id, 'unjustified')}>
                          <XCircle size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                  {t('hr_attendance.no_records')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Justification Modal */}
      {activeJustification && (
        <div className="modal-overlay" onClick={() => setActiveJustification(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('hr_attendance.justification_title')} {activeJustification.type === 'absence' ? t('hr_attendance.absence') : t('hr_attendance.delay')} - {activeJustification.employeeName}</h3>
              <button className="close-btn" onClick={() => setActiveJustification(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              {activeJustification.justificationType === 'text' ? (
                <div className="justification-text">
                  {activeJustification.justificationText}
                </div>
              ) : activeJustification.justificationType === 'document' ? (
                <div className="document-view" onClick={() => alert(t('hr_attendance.opening_doc'))}>
                  <FileText size={24} />
                  <span>{activeJustification.justificationFileName}</span>
                </div>
              ) : null}
            </div>

            <div className="modal-footer">
              <button className="action-btn reject" onClick={() => handleStatusChange(activeJustification.id, 'unjustified')}>
                {t('hr_attendance.reject_justification')}
              </button>
              <button className="action-btn approve" onClick={() => handleStatusChange(activeJustification.id, 'justified')}>
                {t('hr_attendance.accept_justification')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
