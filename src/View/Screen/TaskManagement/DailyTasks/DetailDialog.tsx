import React, { useState, useEffect } from 'react';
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
          <h2>إضافة تفاصيل للمهمة</h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="task-form">
          
          <CustomInput 
            label="اسم التفصيل (العنوان)" 
            required
            type="text"
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            placeholder="مثال: الاتصال بالعميل..." 
          />

          <div className="form-row">
            <CustomDropdown<DetailItem['classification']>
              label="تصنيف التنفيذ"
              value={classification}
              options={[
                { value: 'internal', label: 'تنفيذ داخلي', icon: <Building2 size={16} /> },
                { value: 'phone', label: 'متابعة هاتفية', icon: <Phone size={16} /> },
                { value: 'field', label: 'تنفيذ ميداني', icon: <PersonStanding size={16} /> },
              ]}
              onChange={(val) => setClassification(val)}
            />
            
            <CustomDropdown<DetailItem['recurrenceType']>
              label="تكرار الملاحظة"
              value={recurrenceType}
              options={[
                { value: 'today_only', label: 'لليوم فقط', icon: <Calendar size={16} /> },
                { value: 'always', label: 'دائماً (تثبيت يومي)', icon: <Repeat size={16} /> },
                { value: 'period', label: 'لفترة محددة', icon: <CalendarRange size={16} /> },
              ]}
              onChange={(val) => setRecurrenceType(val)}
            />
          </div>

          {recurrenceType === 'period' && (
            <div className="form-row">
              <CustomInput label="تاريخ البداية" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              <CustomInput label="تاريخ النهاية" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
          )}
          
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>إلغاء</button>
            <button type="submit" className="btn-submit">حفظ الملاحظة</button>
          </div>
        </form>
      </div>
    </div>
  );
};
