import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, AlertTriangle, Award, ShieldAlert, FileText, CheckCircle } from 'lucide-react';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import { useUsersController } from '../../UsersManagement/Users/UsersController';
import './DisciplineTab.css';

interface DisciplineRecord {
  id: string;
  employeeName: string;
  actionType: 'penalty' | 'warning' | 'discipline';
  details: any;
  date: string;
}

export const DisciplineTab: React.FC = () => {
  const { t } = useTranslation();
  const { users } = useUsersController();
  const [records, setRecords] = useState<DisciplineRecord[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  const [filterType, setFilterType] = useState<'all' | 'penalty' | 'warning' | 'discipline'>('all');
  const [employeeId, setEmployeeId] = useState('');
  const [actionType, setActionType] = useState<'penalty' | 'warning' | 'discipline'>('penalty');
  
  // Specific fields
  const [penaltyType, setPenaltyType] = useState('deduction');
  const [deductionAmount, setDeductionAmount] = useState('');
  
  const [warningDesc, setWarningDesc] = useState('');
  
  const [disciplineName, setDisciplineName] = useState('');
  const [hasReward, setHasReward] = useState(false);
  const [rewardType, setRewardType] = useState('financial');
  const [rewardAmount, setRewardAmount] = useState('');

  const handleAddSubmit = () => {
    if (!employeeId) {
      alert(t('hr_discipline.select_employee_err'));
      return;
    }

    const employee = users.find(u => u.id === employeeId);
    const employeeName = employee ? `${employee.firstName} ${employee.lastName}` : t('hr_discipline.employee');

    let details: any = {};
    if (actionType === 'penalty') {
      if (!penaltyType) return alert(t('hr_discipline.select_penalty_err'));
      if (penaltyType === 'deduction' && !deductionAmount) return alert(t('hr_discipline.deduction_amount_err'));
      details = { penaltyType, deductionAmount: penaltyType === 'deduction' ? deductionAmount : null };
    } else if (actionType === 'warning') {
      if (!warningDesc) return alert(t('hr_discipline.warning_desc_err'));
      details = { warningDesc };
    } else if (actionType === 'discipline') {
      if (!disciplineName) return alert(t('hr_discipline.discipline_name_err'));
      if (hasReward) {
        if (!rewardAmount) return alert(t('hr_discipline.value_err'));
        details = { disciplineName, hasReward: true, rewardType, rewardAmount };
      } else {
        details = { disciplineName, hasReward: false };
      }
    }

    const newRecord: DisciplineRecord = {
      id: Date.now().toString(),
      employeeName,
      actionType,
      details,
      date: new Date().toISOString().split('T')[0]
    };

    setRecords([newRecord, ...records]);
    setIsAddDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setEmployeeId('');
    setActionType('penalty');
    setPenaltyType('deduction');
    setDeductionAmount('');
    setWarningDesc('');
    setDisciplineName('');
    setHasReward(false);
    setRewardType('financial');
    setRewardAmount('');
  };

  const getActionInfo = (record: DisciplineRecord) => {
    switch (record.actionType) {
      case 'penalty':
        return {
          icon: <ShieldAlert size={20} color="#ef4444" />,
          title: t('hr_discipline.penalty'),
          colorClass: 'penalty',
          desc: record.details.penaltyType === 'deduction' 
            ? `${t('hr_discipline.deduction')}: ${record.details.deductionAmount}`
            : t('hr_discipline.extra_hours')
        };
      case 'warning':
        return {
          icon: <AlertTriangle size={20} color="#f59e0b" />,
          title: t('hr_discipline.warning'),
          colorClass: 'warning',
          desc: record.details.warningDesc
        };
      case 'discipline':
        return {
          icon: record.details.hasReward ? <Award size={20} color="#10b981" /> : <CheckCircle size={20} color="#3b82f6" />,
          title: record.details.hasReward ? t('hr_discipline.reward_action') : t('hr_discipline.discipline'),
          colorClass: record.details.hasReward ? 'reward' : 'discipline',
          desc: (
            <div>
              <strong>{record.details.disciplineName}</strong>
              {record.details.hasReward && (
                <div style={{ marginTop: '8px', padding: '6px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '6px', color: '#059669', fontSize: '0.9rem' }}>
                  {t('hr_discipline.reward')} {record.details.rewardType === 'financial' ? t('hr_discipline.financial') : t('hr_discipline.other')} - {record.details.rewardAmount}
                </div>
              )}
            </div>
          )
        };
    }
  };

  const filteredRecords = records.filter(r => filterType === 'all' || r.actionType === filterType);

  const stats = {
    penalty: records.filter(r => r.actionType === 'penalty').length,
    warning: records.filter(r => r.actionType === 'warning').length,
    discipline: records.filter(r => r.actionType === 'discipline').length,
  };

  return (
    <div className="disc-container fade-in">
      <div className="disc-header">
        <h2>{t('hr_discipline.title')}</h2>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ width: '200px', zIndex: 10 }}>
            <CustomDropdown
              value={filterType}
              onChange={(v) => setFilterType(v as any)}
              options={[
                { value: 'all', label: t('hr_discipline.filter_all') },
                { value: 'penalty', label: t('hr_discipline.penalties_only') },
                { value: 'warning', label: t('hr_discipline.warnings_only') },
                { value: 'discipline', label: t('hr_discipline.disciplines_only') }
              ]}
            />
          </div>
          <button className="btn-add-disc" onClick={() => setIsAddDialogOpen(true)}>
            <Plus size={18} />
            {t('hr_discipline.add_action')}
          </button>
        </div>
      </div>

      <div className="disc-stats-cards">
        <div className="stat-card penalty" onClick={() => setFilterType(filterType === 'penalty' ? 'all' : 'penalty')}>
          <div className="stat-icon"><ShieldAlert size={24} /></div>
          <div className="stat-info">
            <h4>{t('hr_discipline.penalties')}</h4>
            <span className="stat-count">{stats.penalty}</span>
          </div>
        </div>
        <div className="stat-card warning" onClick={() => setFilterType(filterType === 'warning' ? 'all' : 'warning')}>
          <div className="stat-icon"><AlertTriangle size={24} /></div>
          <div className="stat-info">
            <h4>{t('hr_discipline.warnings')}</h4>
            <span className="stat-count">{stats.warning}</span>
          </div>
        </div>
        <div className="stat-card discipline" onClick={() => setFilterType(filterType === 'discipline' ? 'all' : 'discipline')}>
          <div className="stat-icon"><CheckCircle size={24} /></div>
          <div className="stat-info">
            <h4>{t('hr_discipline.disciplines')}</h4>
            <span className="stat-count">{stats.discipline}</span>
          </div>
        </div>
      </div>

      <div className="disc-grid">
        {filteredRecords.map(record => {
          const info = getActionInfo(record);
          return (
            <div className={`disc-card ${info.colorClass}`} key={record.id}>
              <div className="disc-card-header">
                <div className="disc-type">
                  {info.icon}
                  <span>{info.title}</span>
                </div>
                <div className="disc-date">{record.date}</div>
              </div>
              
              <div className="disc-employee">
                <div className="employee-avatar">
                  {record.employeeName.charAt(0)}
                </div>
                <span>{record.employeeName}</span>
              </div>
              
              <div className="disc-details">
                {info.desc}
              </div>
            </div>
          );
        })}
        {filteredRecords.length === 0 && (
          <div className="no-records">
            {t('hr_discipline.no_records')}
          </div>
        )}
      </div>

      {isAddDialogOpen && (
        <div className="disc-dialog-overlay" onClick={() => setIsAddDialogOpen(false)}>
          <div className="disc-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="disc-dialog-header">
              <h3>{t('hr_discipline.add_action')}</h3>
              <button className="close-btn" onClick={() => setIsAddDialogOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="disc-dialog-form">
              <div className="form-group" style={{ zIndex: 60 }}>
                <CustomDropdown
                  label={t('hr_discipline.employee')}
                  value={employeeId}
                  onChange={setEmployeeId}
                  options={[
                    { value: '', label: t('hr_discipline.choose_employee') },
                    ...users.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }))
                  ]}
                />
              </div>

              <div className="form-group">
                <label>{t('hr_discipline.action_type')}</label>
                <div className="action-type-selector">
                  <label className={`type-btn ${actionType === 'penalty' ? 'active penalty' : ''}`}>
                    <input type="radio" name="actionType" checked={actionType === 'penalty'} onChange={() => setActionType('penalty')} />
                    {t('hr_discipline.penalty')}
                  </label>
                  <label className={`type-btn ${actionType === 'warning' ? 'active warning' : ''}`}>
                    <input type="radio" name="actionType" checked={actionType === 'warning'} onChange={() => setActionType('warning')} />
                    {t('hr_discipline.warning')}
                  </label>
                  <label className={`type-btn ${actionType === 'discipline' ? 'active discipline' : ''}`}>
                    <input type="radio" name="actionType" checked={actionType === 'discipline'} onChange={() => setActionType('discipline')} />
                    {t('hr_discipline.discipline')}
                  </label>
                </div>
              </div>

              {/* Penalty Fields */}
              {actionType === 'penalty' && (
                <div className="conditional-fields">
                  <div className="form-group" style={{ zIndex: 50 }}>
                    <CustomDropdown
                      label={t('hr_discipline.penalty_type')}
                      value={penaltyType}
                      onChange={setPenaltyType}
                      options={[
                        { value: 'deduction', label: t('hr_discipline.deduction') },
                        { value: 'extra_hours', label: t('hr_discipline.extra_hours') }
                      ]}
                    />
                  </div>
                  {penaltyType === 'deduction' && (
                    <div className="form-group">
                      <label>{t('hr_discipline.deduction_value')}</label>
                      <input 
                        type="text" 
                        value={deductionAmount} 
                        onChange={e => setDeductionAmount(e.target.value)} 
                        placeholder={t('hr_discipline.deduction_placeholder')}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Warning Fields */}
              {actionType === 'warning' && (
                <div className="conditional-fields">
                  <div className="form-group">
                    <label>{t('hr_discipline.warning_desc')}</label>
                    <textarea 
                      rows={3} 
                      value={warningDesc} 
                      onChange={e => setWarningDesc(e.target.value)}
                      placeholder={t('hr_discipline.warning_placeholder')}
                    />
                  </div>
                </div>
              )}

              {/* Discipline Fields */}
              {actionType === 'discipline' && (
                <div className="conditional-fields">
                  <div className="form-group">
                    <label>{t('hr_discipline.discipline_name')}</label>
                    <input 
                      type="text" 
                      value={disciplineName} 
                      onChange={e => setDisciplineName(e.target.value)}
                      placeholder={t('hr_discipline.discipline_placeholder')}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={hasReward} 
                        onChange={e => setHasReward(e.target.checked)} 
                        style={{ width: '16px', height: '16px' }}
                      />
                      {t('hr_discipline.attach_reward')}
                    </label>
                  </div>
                  
                  {hasReward && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '4px', padding: '12px', background: 'var(--bg-muted, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border, #e2e8f0)' }}>
                      <div className="form-group" style={{ zIndex: 40 }}>
                        <CustomDropdown
                          label={t('hr_discipline.reward_type')}
                          value={rewardType}
                          onChange={setRewardType}
                          options={[
                            { value: 'financial', label: t('hr_discipline.financial') },
                            { value: 'other', label: t('hr_discipline.other') }
                          ]}
                        />
                      </div>
                      <div className="form-group">
                        <label>{t('hr_discipline.value')}</label>
                        <input 
                          type="text" 
                          value={rewardAmount} 
                          onChange={e => setRewardAmount(e.target.value)}
                          placeholder={t('hr_discipline.value_placeholder')}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="disc-dialog-actions">
                <button className="btn-cancel" onClick={() => setIsAddDialogOpen(false)}>{t('hr_discipline.cancel')}</button>
                <button className="btn-submit" onClick={handleAddSubmit}>{t('hr_discipline.save_action')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
