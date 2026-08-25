import React from 'react';
import { useTranslation } from 'react-i18next';
import { useHRController} from './HRController';
import { useUsersController } from '../UsersManagement/Users/UsersController';
import { CustomDropdown } from '../../widget/CustomDropdown';
import './HR.css';

import { EvaluationTab } from './Tabs/EvaluationTab';
import { LeavesTab } from './Tabs/LeavesTab';
import { EmployeeFilesTab } from './Tabs/EmployeeFilesTab';
import { AttendanceTab } from './Tabs/AttendanceTab';
import { DisciplineTab } from './Tabs/DisciplineTab';
import { DialogDate } from '../../../core/functions/DialogDate';
import { Calendar } from 'lucide-react';

export const HR: React.FC = () => {
  const { activeTab, setActiveTab, selectedEmployee, setSelectedEmployee, startDate, setStartDate, endDate, setEndDate } = useHRController();
  const { users } = useUsersController();
  const [isDateDialogOpen, setIsDateDialogOpen] = React.useState(false);
  const { t } = useTranslation();

  const renderTabContent = () => {
    switch (activeTab) {
      case 'evaluation':
        return <EvaluationTab selectedEmployee={selectedEmployee} startDate={startDate} endDate={endDate} />;
      case 'leaves':
        return <LeavesTab />;
      case 'files':
        return <EmployeeFilesTab />;
      case 'attendance':
        return <AttendanceTab />;
      case 'discipline':
        return <DisciplineTab />;
      default:
        return null;
    }
  };

  return (
    <div className="hr-container" style={{ fontFamily: 'var(--sans)' }}>
      <div className="hr-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <h1>{t('hr.title')}</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          
          <button className="date-filter-btn" onClick={() => setIsDateDialogOpen(true)}>
            <Calendar size={18} />
            <span>
              {startDate && endDate ? `${startDate} ${t('hr.to')} ${endDate}` : t('hr.filter_date')}
            </span>
          </button>

          <div style={{ minWidth: '200px', zIndex: 10 }}>
            <CustomDropdown
              value={selectedEmployee}
              onChange={setSelectedEmployee}
              options={[
                { value: 'all', label: t('hr.all_employees') },
                ...users.map(u => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }))
              ]}
            />
          </div>
        </div>
      </div>

      <div className="hr-tabs">
        <button 
          className={`hr-tab-btn ${activeTab === 'evaluation' ? 'active' : ''}`}
          onClick={() => setActiveTab('evaluation')}
        >
          {t('hr.evaluation')}
        </button>
        <button 
          className={`hr-tab-btn ${activeTab === 'leaves' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaves')}
        >
          {t('hr.leaves')}
        </button>
        <button 
          className={`hr-tab-btn ${activeTab === 'files' ? 'active' : ''}`}
          onClick={() => setActiveTab('files')}
        >
          {t('hr.files')}
        </button>
        <button 
          className={`hr-tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          {t('hr.attendance')}
        </button>
        <button 
          className={`hr-tab-btn ${activeTab === 'discipline' ? 'active' : ''}`}
          onClick={() => setActiveTab('discipline')}
        >
          {t('hr.discipline')}
        </button>
      </div>

      <div className="hr-content-area">
        {renderTabContent()}
      </div>

      <DialogDate 
        isOpen={isDateDialogOpen} 
        onClose={() => setIsDateDialogOpen(false)} 
        onConfirm={(dates) => {
          setStartDate(dates.start.toISOString().split('T')[0]);
          setEndDate(dates.end.toISOString().split('T')[0]);
          setIsDateDialogOpen(false);
        }} 
        initialStart={startDate ? new Date(startDate) : new Date()}
        initialEnd={endDate ? new Date(endDate) : new Date()}
      />
    </div>
  );
};
