import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Building2, Phone, PersonStanding, Calendar, Repeat, CalendarRange } from 'lucide-react';
import type { Task, DetailItem } from './DailyTasksController';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import { CustomInput } from '../../../widget/CustomInput';

interface DetailDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (taskId: string, templateId: string | undefined, detail: Omit<DetailItem, 'id'>) => void;
  task: Task | null;
}

export const DetailDialog: React.FC<DetailDialogProps> = ({ isOpen, onClose, onAdd, task }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [classification, setClassification] = useState<DetailItem['classification']>('internal');
  const [recurrenceType, setRecurrenceType] = useState<DetailItem['recurrenceType']>('today_only');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setClassification('internal');
      setRecurrenceType('today_only');
      setStartDate('');
      setEndDate('');
    }
  }, [isOpen]);

  if (!isOpen || !task) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(task.id, task.templateId, {
      title,
      classification,
      recurrenceType,
      startDate: recurrenceType === 'period' ? startDate : undefined,
      endDate: recurrenceType === 'period' ? endDate : undefined,
    });
  };

  return (
    <div className="task-dialog-overlay" onClick={onClose}>
      <div className="task-dialog" onClick={(e) => e.stopPropagation()} dir="rtl">
        <div className="task-dialog-header">
          <h2>{t('daily_tasks.add_details_to_task')}</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="task-form">
          
          <CustomInput 
            label={t('daily_tasks.detail_name')}
            required
            type="text"
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            placeholder={t('daily_tasks.detail_name_placeholder')}
          />

          <div className="form-row">
            <CustomDropdown<DetailItem['classification']>
              label={t('daily_tasks.execution_classification')}
              value={classification}
              options={[
                { value: 'internal', label: t('daily_tasks.internal_execution'), icon: <Building2 size={16} /> },
                { value: 'phone', label: t('daily_tasks.phone_followup'), icon: <Phone size={16} /> },
                { value: 'field', label: t('daily_tasks.field_execution'), icon: <PersonStanding size={16} /> },
              ]}
              onChange={(val) => setClassification(val)}
            />
            
            <CustomDropdown<DetailItem['recurrenceType']>
              label={t('daily_tasks.note_recurrence')}
              value={recurrenceType}
              options={[
                { value: 'today_only', label: t('daily_tasks.today_only'), icon: <Calendar size={16} /> },
                { value: 'always', label: t('daily_tasks.always_daily'), icon: <Repeat size={16} /> },
                { value: 'period', label: t('daily_tasks.specific_period'), icon: <CalendarRange size={16} /> },
              ]}
              onChange={(val) => setRecurrenceType(val)}
            />
          </div>

          {recurrenceType === 'period' && (
            <div className="form-row">
              <CustomInput label={t('daily_tasks.start_date')} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              <CustomInput label={t('daily_tasks.end_date')} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
          )}
          
          <div className="form-actions" style={{ marginTop: '24px' }}>
            <button type="button" className="btn-cancel" onClick={onClose}>{t('daily_tasks.cancel')}</button>
            <button type="submit" className="btn-submit">{t('daily_tasks.save_details')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
