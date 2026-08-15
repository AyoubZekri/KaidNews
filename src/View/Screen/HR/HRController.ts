import { useState } from 'react';

export type HRTab = 'evaluation' | 'leaves' | 'files' | 'attendance' | 'discipline';

export const useHRController = () => {
  const [activeTab, setActiveTab] = useState<HRTab>('evaluation');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  return {
    activeTab,
    setActiveTab,
    selectedEmployee,
    setSelectedEmployee,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
  };
};
