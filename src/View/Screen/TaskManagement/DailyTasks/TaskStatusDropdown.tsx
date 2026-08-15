import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle, Loader, CircleDashed, ChevronDown } from 'lucide-react';
import type { Task } from './DailyTasksController';
import './TaskStatusDropdown.css';

interface Props {
  status: Task['status'];
  onStatusChange: (newStatus: Task['status']) => void;
}

const statusConfig = {
  pending: {
    label: 'قيد الانتظار',
    icon: CircleDashed,
    className: 'status-pending'
  },
  in_progress: {
    label: 'قيد التنفيذ',
    icon: Loader,
    className: 'status-in_progress'
  },
  completed: {
    label: 'مكتملة',
    icon: CheckCircle,
    className: 'status-completed'
  }
};

export const TaskStatusDropdown: React.FC<Props> = ({ status, onStatusChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const current = statusConfig[status];
  const CurrentIcon = current.icon;

  const handleSelect = (newStatus: Task['status']) => {
    onStatusChange(newStatus);
    setIsOpen(false);
  };

  return (
    <div className="task-status-dropdown" ref={dropdownRef}>
      <button 
        className={`status-trigger ${current.className}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="تغيير الحالة"
      >
        <CurrentIcon size={14} />
        <span>{current.label}</span>
        <ChevronDown size={14} className={`chevron ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="status-menu" dir="rtl">
          {(Object.entries(statusConfig) as [Task['status'], typeof statusConfig['pending']][]).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <button
                key={key}
                className={`status-option ${status === key ? 'selected' : ''} ${config.className}-text`}
                onClick={() => handleSelect(key)}
              >
                <Icon size={14} />
                <span>{config.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
