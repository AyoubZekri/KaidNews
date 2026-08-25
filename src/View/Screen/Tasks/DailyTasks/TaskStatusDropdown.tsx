import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Loader, CircleDashed, ChevronDown } from 'lucide-react';
import type { Task } from './DailyTasksController';
import './TaskStatusDropdown.css';

interface Props {
  status: Task['status'];
  onStatusChange: (newStatus: Task['status']) => void;
}

export const TaskStatusDropdown: React.FC<Props> = ({ status, onStatusChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const statusConfig = {
    pending: {
      label: t('daily_tasks.pending'),
      icon: CircleDashed,
      className: 'status-pending'
    },
    in_progress: {
      label: t('daily_tasks.in_progress'),
      icon: Loader,
      className: 'status-in_progress'
    },
    completed: {
      label: t('daily_tasks.completed'),
      icon: CheckCircle,
      className: 'status-completed'
    }
  };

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
        aria-label={t('daily_tasks.change_status')}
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
