import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLeavesTabController } from './LeavesTabController';
import { Plus, Check, X, FileText, Printer, Paperclip, Calendar } from 'lucide-react';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import './LeavesTab.css';

export const LeavesTab: React.FC = () => {
  const { t } = useTranslation();
  const {
    requests,
    users,
    isAddDialogOpen,
    setIsAddDialogOpen,
    addRequest,
    updateStatus,
    printDocument
  } = useLeavesTabController();

  const [newReq, setNewReq] = useState({
    startDate: '',
    endDate: '',
    reason: '',
    documentName: ''
  });
  const [leaveType, setLeaveType] = useState<'single' | 'period'>('single');

  const handleAddSubmit = () => {
    const isSingle = leaveType === 'single';
    const submitEndDate = isSingle ? newReq.startDate : newReq.endDate;
    
    if (!newReq.startDate || (!isSingle && !newReq.endDate) || !newReq.reason) {
      alert(t('hr_leaves.fill_required'));
      return;
    }
    
    addRequest({
      startDate: newReq.startDate,
      endDate: submitEndDate,
      reason: newReq.reason,
      documentName: newReq.documentName || undefined
    });
    setNewReq({ startDate: '', endDate: '', reason: '', documentName: '' });
    setLeaveType('single');
  };

  const renderStatus = (status: string) => {
    switch (status) {
      case 'pending': return <span className="leave-status pending">{t('hr_leaves.pending')}</span>;
      case 'approved': return <span className="leave-status approved">{t('hr_leaves.approved')}</span>;
      case 'rejected': return <span className="leave-status rejected">{t('hr_leaves.rejected')}</span>;
      default: return null;
    }
  };

  return (
    <div className="leaves-container fade-in">
      <div className="leaves-header">
        <h2>{t('hr_leaves.title')}</h2>
        <button className="btn-add-leave" onClick={() => setIsAddDialogOpen(true)}>
          <Plus size={18} />
          {t('hr_leaves.add_leave_request')}
        </button>
      </div>

      <div className="leaves-grid">
        {requests.map(req => (
          <div className="leave-card" key={req.id}>
            <div className="leave-card-header">
              <div className="leave-employee">
                <div className="employee-avatar">
                  {req.employeeName.charAt(0)}
                </div>
                {req.employeeName}
              </div>
              {renderStatus(req.status)}
            </div>

            <div className="leave-details">
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Calendar size={16} />
                <span>
                  {req.startDate === req.endDate 
                    ? `${t('hr_leaves.day')}: ${req.startDate}`
                    : `${t('hr_leaves.from')} ${req.startDate} ${t('hr.to')} ${req.endDate}`
                  }
                </span>
              </div>
              
              <div className="leave-reason">
                <strong>{t('hr_leaves.reason')}</strong> {req.reason}
              </div>

              {req.documentName && (
                <div 
                  className="leave-document" 
                  title={t('hr_leaves.view_justification')}
                  onClick={() => alert(`${t('hr_leaves.view_justification')}: ${req.documentName}`)}
                >
                  <Paperclip size={14} />
                  {t('hr_leaves.justification')}
                </div>
              )}
            </div>

            <div className="leave-actions">
              {req.status === 'pending' && (
                <>
                  <button className="leave-btn approve" onClick={() => updateStatus(req.id, 'approved')}>
                    <Check size={18} /> {t('hr_leaves.approve')}
                  </button>
                  <button className="leave-btn reject" onClick={() => updateStatus(req.id, 'rejected')}>
                    <X size={18} /> {t('hr_leaves.reject')}
                  </button>
                </>
              )}
              {req.status === 'approved' && (
                <button className="leave-btn print" onClick={() => printDocument(req)}>
                  <Printer size={18} /> {t('hr_leaves.print_doc')}
                </button>
              )}
            </div>
          </div>
        ))}
        {requests.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            {t('hr_leaves.no_requests')}
          </div>
        )}
      </div>

      {isAddDialogOpen && (
        <div className="leave-dialog-overlay" onClick={() => setIsAddDialogOpen(false)}>
          <div className="leave-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="leave-dialog-header">
              <h3>{t('hr_leaves.add_new_leave')}</h3>
              <button className="close-btn" onClick={() => setIsAddDialogOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="leave-dialog-form">
              <div className="form-group" style={{ flexDirection: 'row', gap: '16px', marginBottom: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0 }}>
                  <input 
                    type="radio" 
                    name="leaveType"
                    checked={leaveType === 'single'}
                    onChange={() => setLeaveType('single')}
                    style={{ width: 'auto', margin: 0 }}
                  />
                  {t('hr_leaves.one_day')}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0 }}>
                  <input 
                    type="radio" 
                    name="leaveType"
                    checked={leaveType === 'period'}
                    onChange={() => setLeaveType('period')}
                    style={{ width: 'auto', margin: 0 }}
                  />
                  {t('hr_leaves.specific_period')}
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{leaveType === 'single' ? t('hr_leaves.leave_date') : t('hr_leaves.start_date')}</label>
                  <input 
                    type="date" 
                    value={newReq.startDate}
                    onChange={e => setNewReq({ ...newReq, startDate: e.target.value })}
                  />
                </div>

                {leaveType === 'period' && (
                  <div className="form-group">
                    <label>{t('hr_leaves.end_date')}</label>
                    <input 
                      type="date" 
                      value={newReq.endDate}
                      onChange={e => setNewReq({ ...newReq, endDate: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>{t('hr_leaves.leave_reason')}</label>
                <textarea 
                  rows={3}
                  value={newReq.reason}
                  onChange={e => setNewReq({ ...newReq, reason: e.target.value })}
                  placeholder={t('hr_leaves.reason_placeholder')}
                />
              </div>

              <div className="form-group file-upload-wrapper">
                <label>{t('hr_leaves.attach_justification')}</label>
                <div className="custom-file-upload">
                  <input 
                    type="file" 
                    id="file-upload"
                    className="file-upload-input"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setNewReq({ ...newReq, documentName: file.name });
                      } else {
                        setNewReq({ ...newReq, documentName: '' });
                      }
                    }}
                  />
                  <label htmlFor="file-upload" className="file-upload-label">
                    <Paperclip size={18} />
                    <span>{newReq.documentName ? newReq.documentName : t('hr_leaves.choose_file')}</span>
                  </label>
                </div>
              </div>
              
              <div className="leave-dialog-actions">
                <button className="btn-cancel" onClick={() => setIsAddDialogOpen(false)}>{t('hr_leaves.cancel')}</button>
                <button className="btn-submit" onClick={handleAddSubmit}>{t('hr_leaves.save_request')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
