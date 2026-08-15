import React, { useState } from 'react';
import { Plus, X, AlertTriangle, Award, ShieldAlert, FileText, CheckCircle } from 'lucide-react';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import { useUsersController } from '../../UserManagement/Users/UsersController';
import './DisciplineTab.css';

interface DisciplineRecord {
  id: string;
  employeeName: string;
  actionType: 'penalty' | 'warning' | 'discipline';
  details: any;
  date: string;
}

export const DisciplineTab: React.FC = () => {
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
      alert('يرجى اختيار الموظف');
      return;
    }

    const employee = users.find(u => u.id === employeeId);
    const employeeName = employee ? `${employee.firstName} ${employee.lastName}` : 'موظف';

    let details: any = {};
    if (actionType === 'penalty') {
      if (!penaltyType) return alert('يرجى اختيار نوع العقوبة');
      if (penaltyType === 'deduction' && !deductionAmount) return alert('يرجى إدخال قيمة الخصم');
      details = { penaltyType, deductionAmount: penaltyType === 'deduction' ? deductionAmount : null };
    } else if (actionType === 'warning') {
      if (!warningDesc) return alert('يرجى إدخال وصف الإنذار');
      details = { warningDesc };
    } else if (actionType === 'discipline') {
      if (!disciplineName) return alert('يرجى إدخال اسم الإنضباط');
      if (hasReward) {
        if (!rewardAmount) return alert('يرجى إدخال القيمة');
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
          title: 'عقوبة',
          colorClass: 'penalty',
          desc: record.details.penaltyType === 'deduction' 
            ? `خصم: ${record.details.deductionAmount}`
            : 'زيادة ساعات'
        };
      case 'warning':
        return {
          icon: <AlertTriangle size={20} color="#f59e0b" />,
          title: 'إنذار',
          colorClass: 'warning',
          desc: record.details.warningDesc
        };
      case 'discipline':
        return {
          icon: record.details.hasReward ? <Award size={20} color="#10b981" /> : <CheckCircle size={20} color="#3b82f6" />,
          title: record.details.hasReward ? 'إنضباط ومكافئة' : 'إنضباط',
          colorClass: record.details.hasReward ? 'reward' : 'discipline',
          desc: (
            <div>
              <strong>{record.details.disciplineName}</strong>
              {record.details.hasReward && (
                <div style={{ marginTop: '8px', padding: '6px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '6px', color: '#059669', fontSize: '0.9rem' }}>
                  مكافئة: {record.details.rewardType === 'financial' ? 'مبلغ مالي' : 'أخرى'} - {record.details.rewardAmount}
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
        <h2>الانضباط والعقوبات والمكافآت</h2>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ width: '200px', zIndex: 10 }}>
            <CustomDropdown
              value={filterType}
              onChange={(v) => setFilterType(v as any)}
              options={[
                { value: 'all', label: 'تصفية: الكل' },
                { value: 'penalty', label: 'عقوبات فقط' },
                { value: 'warning', label: 'إنذارات فقط' },
                { value: 'discipline', label: 'إنضباط ومكافآت' }
              ]}
            />
          </div>
          <button className="btn-add-disc" onClick={() => setIsAddDialogOpen(true)}>
            <Plus size={18} />
            إضافة إجراء جديد
          </button>
        </div>
      </div>

      <div className="disc-stats-cards">
        <div className="stat-card penalty" onClick={() => setFilterType(filterType === 'penalty' ? 'all' : 'penalty')}>
          <div className="stat-icon"><ShieldAlert size={24} /></div>
          <div className="stat-info">
            <h4>عقوبات</h4>
            <span className="stat-count">{stats.penalty}</span>
          </div>
        </div>
        <div className="stat-card warning" onClick={() => setFilterType(filterType === 'warning' ? 'all' : 'warning')}>
          <div className="stat-icon"><AlertTriangle size={24} /></div>
          <div className="stat-info">
            <h4>إنذارات</h4>
            <span className="stat-count">{stats.warning}</span>
          </div>
        </div>
        <div className="stat-card discipline" onClick={() => setFilterType(filterType === 'discipline' ? 'all' : 'discipline')}>
          <div className="stat-icon"><CheckCircle size={24} /></div>
          <div className="stat-info">
            <h4>إنضباط ومكافآت</h4>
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
            لا توجد سجلات مطابقة للفلتر الحالي
          </div>
        )}
      </div>

      {isAddDialogOpen && (
        <div className="disc-dialog-overlay" onClick={() => setIsAddDialogOpen(false)}>
          <div className="disc-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="disc-dialog-header">
              <h3>إضافة إجراء جديد</h3>
              <button className="close-btn" onClick={() => setIsAddDialogOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="disc-dialog-form">
              <div className="form-group" style={{ zIndex: 60 }}>
                <CustomDropdown
                  label="الموظف"
                  value={employeeId}
                  onChange={setEmployeeId}
                  options={[
                    { value: '', label: 'اختر الموظف...' },
                    ...users.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }))
                  ]}
                />
              </div>

              <div className="form-group">
                <label>نوع الإجراء</label>
                <div className="action-type-selector">
                  <label className={`type-btn ${actionType === 'penalty' ? 'active penalty' : ''}`}>
                    <input type="radio" name="actionType" checked={actionType === 'penalty'} onChange={() => setActionType('penalty')} />
                    عقوبة
                  </label>
                  <label className={`type-btn ${actionType === 'warning' ? 'active warning' : ''}`}>
                    <input type="radio" name="actionType" checked={actionType === 'warning'} onChange={() => setActionType('warning')} />
                    إنذار
                  </label>
                  <label className={`type-btn ${actionType === 'discipline' ? 'active discipline' : ''}`}>
                    <input type="radio" name="actionType" checked={actionType === 'discipline'} onChange={() => setActionType('discipline')} />
                    إنضباط
                  </label>
                </div>
              </div>

              {/* Penalty Fields */}
              {actionType === 'penalty' && (
                <div className="conditional-fields">
                  <div className="form-group" style={{ zIndex: 50 }}>
                    <CustomDropdown
                      label="نوع العقوبة"
                      value={penaltyType}
                      onChange={setPenaltyType}
                      options={[
                        { value: 'deduction', label: 'خصم' },
                        { value: 'extra_hours', label: 'زيادة ساعات' }
                      ]}
                    />
                  </div>
                  {penaltyType === 'deduction' && (
                    <div className="form-group">
                      <label>قيمة الخصم</label>
                      <input 
                        type="text" 
                        value={deductionAmount} 
                        onChange={e => setDeductionAmount(e.target.value)} 
                        placeholder="مثال: 500"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Warning Fields */}
              {actionType === 'warning' && (
                <div className="conditional-fields">
                  <div className="form-group">
                    <label>وصف الإنذار</label>
                    <textarea 
                      rows={3} 
                      value={warningDesc} 
                      onChange={e => setWarningDesc(e.target.value)}
                      placeholder="اكتب تفاصيل الإنذار..."
                    />
                  </div>
                </div>
              )}

              {/* Discipline Fields */}
              {actionType === 'discipline' && (
                <div className="conditional-fields">
                  <div className="form-group">
                    <label>اسم الإنضباط</label>
                    <input 
                      type="text" 
                      value={disciplineName} 
                      onChange={e => setDisciplineName(e.target.value)}
                      placeholder="مثال: التزام بمواعيد الحضور، أداء متميز..."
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
                      إرفاق مكافئة مع هذا الإنضباط
                    </label>
                  </div>
                  
                  {hasReward && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '4px', padding: '12px', background: 'var(--bg-muted, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border, #e2e8f0)' }}>
                      <div className="form-group" style={{ zIndex: 40 }}>
                        <CustomDropdown
                          label="نوع المكافئة"
                          value={rewardType}
                          onChange={setRewardType}
                          options={[
                            { value: 'financial', label: 'مبلغ مالي' },
                            { value: 'other', label: 'أخرى' }
                          ]}
                        />
                      </div>
                      <div className="form-group">
                        <label>القيمة</label>
                        <input 
                          type="text" 
                          value={rewardAmount} 
                          onChange={e => setRewardAmount(e.target.value)}
                          placeholder="مثال: 1000"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="disc-dialog-actions">
                <button className="btn-cancel" onClick={() => setIsAddDialogOpen(false)}>إلغاء</button>
                <button className="btn-submit" onClick={handleAddSubmit}>حفظ الإجراء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
