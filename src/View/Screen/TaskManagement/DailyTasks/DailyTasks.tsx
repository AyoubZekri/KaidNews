import React from 'react';
import { Clock, Users, Flame, AlertCircle, ArrowDownCircle, Plus, Edit2, FileText, Building2, Phone, PersonStanding } from 'lucide-react';
import { useDailyTasksController, type Task } from './DailyTasksController';
import { TaskDialog } from './TaskDialog';
import { DetailDialog } from './DetailDialog';
import { ViewDetailsDialog } from './ViewDetailsDialog';
import { TaskStatusDropdown } from './TaskStatusDropdown';
import { CustomDropdown } from '../../../widget/CustomDropdown';
import './DailyTasks.css';

export const DailyTasks: React.FC = () => {
  const {
    selectedDate, setSelectedDate,
    selectedEmployee, setSelectedEmployee, availableEmployees,
    tasks,
    isAddDialogOpen, setIsAddDialogOpen, addTask,
    isEditDialogOpen, setIsEditDialogOpen, taskToEdit, openEditDialog, editTask,
    changeTaskStatus,
    isDetailDialogOpen, setIsDetailDialogOpen, taskForDetail, openDetailDialog, addDetailToTask,
    taskToViewDetails, setTaskToViewDetails
  } = useDailyTasksController();

  const renderPriorityBadge = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return <div className="badge priority-high"><Flame size={14} /> عالية</div>;
      case 'medium':
        return <div className="badge priority-medium"><AlertCircle size={14} /> متوسطة</div>;
      case 'low':
        return <div className="badge priority-low"><ArrowDownCircle size={14} /> منخفضة</div>;
    }
  };

  const getRecurrenceLabel = (rec: string) => {
    if (rec === 'always') return 'دائماً';
    if (rec === 'today_only') return 'لليوم فقط';
    if (rec === 'period') return 'فترة محددة';
    return rec;
  };

  const getClassificationBadge = (cls: string) => {
    if (cls === 'internal') return { text: 'تنفيذ داخلي', icon: <Building2 size={12} />, color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)' };
    if (cls === 'phone') return { text: 'متابعة هاتفية', icon: <Phone size={12} />, color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)' };
    if (cls === 'field') return { text: 'تنفيذ ميداني', icon: <PersonStanding size={12} />, color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)' };
    return { text: cls, icon: null, color: '#6B7280', bg: 'rgba(107, 114, 128, 0.1)' };
  };

  return (
    <div className="daily-tasks-container">
      <div className="daily-tasks-header" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        <h2 className="daily-tasks-title" style={{ margin: 0 }}>المهام اليومية</h2>

        <div className="filters-container" style={{ flex: 1, display: 'flex', justifyContent: 'center', gap: '16px' }}>
          <div className="date-filter">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border, #d1d5db)',
                fontFamily: 'inherit',
                backgroundColor: 'var(--bg, #fff)',
                color: 'var(--text, #111827)'
              }}
            />
          </div>
          <div className="employee-filter" style={{ minWidth: '150px' }}>
            <CustomDropdown
              value={selectedEmployee}
              onChange={setSelectedEmployee}
              options={[
                { value: 'all', label: 'كل الموظفين' },
                ...availableEmployees.map(emp => ({ value: emp, label: emp }))
              ]}
            />
          </div>
        </div>

        <button className="btn-add-task" onClick={() => setIsAddDialogOpen(true)}>
          <Plus size={18} />
          إضافة مهمة
        </button>
      </div>

      <div className="tasks-grid">
        {tasks.map(task => (
          <div key={task.id} className="task-card">
            <div className="task-header">
              <div className="task-time">
                <Clock size={16} />
                <span>{task.startTime} - {task.endTime}</span>
              </div>
              <div className="task-header-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {renderPriorityBadge(task.priority)}
                <button className="btn-icon" onClick={() => openDetailDialog(task)} title="إضافة تفاصيل">
                  <FileText size={16} />
                </button>
                <button className="btn-icon" onClick={() => openEditDialog(task)} title="تعديل المهمة">
                  <Edit2 size={16} />
                </button>
              </div>
            </div>

            <h3 className="task-title">{task.title}</h3>
            
            {task.detailsList && task.detailsList.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
                <button 
                  className="btn-view-details" 
                  onClick={() => setTaskToViewDetails(task)}
                >
                  <FileText size={16} />
                  عرض التفاصيل ({task.detailsList.length})
                </button>
              </div>
            )}

            <div className="task-footer">
              <div className="task-assignees">
                <Users size={16} />
                <span>{task.assignees.join('، ')}</span>
              </div>
              <TaskStatusDropdown
                status={task.status}
                onStatusChange={(newStatus) => changeTaskStatus(task.id, newStatus)}
              />
            </div>
          </div>
        ))}
      </div>

      <TaskDialog
        isOpen={isAddDialogOpen || isEditDialogOpen}
        onClose={() => {
          setIsAddDialogOpen(false);
          setIsEditDialogOpen(false);
        }}
        onAdd={addTask}
        onEdit={editTask}
        taskToEdit={taskToEdit}
      />

      <DetailDialog
        isOpen={isDetailDialogOpen}
        onClose={() => setIsDetailDialogOpen(false)}
        onAdd={addDetailToTask}
        task={taskForDetail}
      />

      <ViewDetailsDialog 
        task={taskToViewDetails}
        onClose={() => setTaskToViewDetails(null)}
      />
    </div>
  );
};
