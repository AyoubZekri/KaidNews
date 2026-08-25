import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CircleDashed, Loader, CheckCircle, ArrowDownCircle, AlertCircle, Flame } from 'lucide-react';
import type { Task } from './DailyTasksController';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import { CustomInput } from '../../../widget/CustomInput';
import './TaskDialog.css';

interface TaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: Omit<Task, 'id' | 'detailsList'>) => void;
  onEdit?: (task: Omit<Task, 'detailsList'>, updateTemplate?: boolean) => void;
  taskToEdit?: Task | null;
}

export const TaskDialog: React.FC<TaskDialogProps> = ({ isOpen, onClose, onAdd, onEdit, taskToEdit }) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [assignees, setAssignees] = useState('');
  const [status, setStatus] = useState<Task['status']>('pending');
  const [priority, setPriority] = useState<Task['priority']>('medium');

  useEffect(() => {
    if (taskToEdit && isOpen) {
      setTitle(taskToEdit.title);
      setStartTime(taskToEdit.startTime);
      setEndTime(taskToEdit.endTime);
      setAssignees(taskToEdit.assignees.join(', '));
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
    } else if (isOpen) {
      setTitle('');
      setStartTime('');
      setEndTime('');
      setAssignees('');
      setStatus('pending');
      setPriority('medium');
    }
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent, updateTemplate: boolean = false) => {
    e.preventDefault();
    const taskData = {
      title,
      startTime,
      endTime,
      assignees: assignees.split(',').map(s => s.trim()).filter(Boolean),
      status,
      priority,
    };
    
    if (taskToEdit && onEdit) {
      onEdit({ ...taskData, id: taskToEdit.id, templateId: taskToEdit.templateId, date: taskToEdit.date }, updateTemplate);
    } else {
      onAdd(taskData);
    }
  };

  return (
    <div className="task-dialog-overlay" onClick={onClose}>
      <div className="task-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="task-dialog-header">
          <h2>{taskToEdit ? t('daily_tasks.edit_fixed_task') : t('daily_tasks.add_fixed_task')}</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={(e) => handleSubmit(e, false)} className="task-form">
          <CustomInput 
            label={t('daily_tasks.task_title')}
            required 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            placeholder={t('daily_tasks.task_title_placeholder')}
          />
          
          <div className="form-row">
            <CustomInput label={t('daily_tasks.start_time')} required type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <CustomInput label={t('daily_tasks.end_time')} required type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
          <CustomInput 
            label={t('daily_tasks.assignees')}
            required 
            type="text" 
            value={assignees} 
            onChange={(e) => setAssignees(e.target.value)} 
            placeholder={t('daily_tasks.assignees_placeholder')}
          />
          <div className="form-row">
            <CustomDropdown<Task['status']>
              label={t('daily_tasks.status')}
              value={status}
              options={[
                { value: 'pending', label: t('daily_tasks.pending'), icon: <CircleDashed size={16} /> },
                { value: 'in_progress', label: t('daily_tasks.in_progress'), icon: <Loader size={16} /> },
                { value: 'completed', label: t('daily_tasks.completed'), icon: <CheckCircle size={16} /> },
              ]}
              onChange={(val) => setStatus(val)}
            />
            <CustomDropdown<Task['priority']>
              label={t('daily_tasks.priority')}
              value={priority}
              options={[
                { value: 'low', label: t('daily_tasks.low'), icon: <ArrowDownCircle size={16} color="#3B82F6" /> },
                { value: 'medium', label: t('daily_tasks.medium'), icon: <AlertCircle size={16} color="#F59E0B" /> },
                { value: 'high', label: t('daily_tasks.high'), icon: <Flame size={16} color="#EF4444" /> },
              ]}
              onChange={(val) => setPriority(val)}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>{t('daily_tasks.cancel')}</button>
            
            {taskToEdit ? (
              <div className="edit-actions" style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn-submit" onClick={(e) => handleSubmit(e, false)}>
                  {t('daily_tasks.save_today_only')}
                </button>
                <button type="button" className="btn-submit permanent" style={{ backgroundColor: '#B71C1C' }} onClick={(e) => handleSubmit(e, true)}>
                  {t('daily_tasks.update_permanent_template')}
                </button>
              </div>
            ) : (
              <button type="submit" className="btn-submit">{t('daily_tasks.add_and_save_template')}</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
