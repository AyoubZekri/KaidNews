import React, { useState, useEffect } from 'react';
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
      <div className="task-dialog" onClick={(e) => e.stopPropagation()} dir="rtl">
        <div className="task-dialog-header">
          <h2>{taskToEdit ? 'تعديل المهمة الثابتة' : 'إضافة مهمة ثابتة جديدة'}</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={(e) => handleSubmit(e, false)} className="task-form">
          <CustomInput 
            label="عنوان المهمة" 
            required 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            placeholder="أدخل عنوان المهمة..." 
          />
          
          <div className="form-row">
            <CustomInput label="وقت البدء" required type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <CustomInput label="وقت الانتهاء" required type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
          <CustomInput 
            label="المسند إليهم (مفصولين بفاصلة)" 
            required 
            type="text" 
            value={assignees} 
            onChange={(e) => setAssignees(e.target.value)} 
            placeholder="أحمد, محمد, سارة..." 
          />
          <div className="form-row">
            <CustomDropdown<Task['status']>
              label="الحالة"
              value={status}
              options={[
                { value: 'pending', label: 'قيد الانتظار', icon: <CircleDashed size={16} /> },
                { value: 'in_progress', label: 'قيد التنفيذ', icon: <Loader size={16} /> },
                { value: 'completed', label: 'مكتملة', icon: <CheckCircle size={16} /> },
              ]}
              onChange={(val) => setStatus(val)}
            />
            <CustomDropdown<Task['priority']>
              label="الأولوية"
              value={priority}
              options={[
                { value: 'low', label: 'منخفضة', icon: <ArrowDownCircle size={16} color="#3B82F6" /> },
                { value: 'medium', label: 'متوسطة', icon: <AlertCircle size={16} color="#F59E0B" /> },
                { value: 'high', label: 'عالية', icon: <Flame size={16} color="#EF4444" /> },
              ]}
              onChange={(val) => setPriority(val)}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>إلغاء</button>
            
            {taskToEdit ? (
              <div className="edit-actions" style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn-submit" onClick={(e) => handleSubmit(e, false)}>
                  حفظ لليوم فقط
                </button>
                <button type="button" className="btn-submit permanent" style={{ backgroundColor: '#B71C1C' }} onClick={(e) => handleSubmit(e, true)}>
                  تحديث دائم للقالب
                </button>
              </div>
            ) : (
              <button type="submit" className="btn-submit">إضافة وحفظ كقالب دائم</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
