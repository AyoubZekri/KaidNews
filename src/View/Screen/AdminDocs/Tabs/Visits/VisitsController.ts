import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export interface Visit {
  id: string;
  visitorName: string;
  visitDate: string;
  visitTime: string;
  reason: string;
  status: 'scheduled' | 'pending' | 'completed' | 'cancelled';
}

const VISITS_STORAGE_KEY = 'visits_data';

export const useVisitsController = () => {
  const { t } = useTranslation();

  const [visits, setVisits] = useState<Visit[]>(() => {
    const saved = localStorage.getItem(VISITS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse visits', e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(visits));
  }, [visits]);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [visitorName, setVisitorName] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState<Visit['status']>('scheduled');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName || !visitDate || !visitTime) {
      alert(t('admin_docs.fill_required', 'يرجى تعبئة جميع الحقول المطلوبة.'));
      return;
    }

    const newVisit: Visit = {
      id: editingId || Math.random().toString(),
      visitorName,
      visitDate,
      visitTime,
      reason,
      status,
    };

    if (editingId) {
      setVisits(visits.map(v => v.id === editingId ? newVisit : v));
    } else {
      setVisits([newVisit, ...visits]);
    }
    closeEditor();
  };

  const openEdit = (visit: Visit) => {
    setEditingId(visit.id);
    setVisitorName(visit.visitorName);
    setVisitDate(visit.visitDate);
    setVisitTime(visit.visitTime);
    setReason(visit.reason);
    setStatus(visit.status);
    setIsEditorOpen(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setVisitorName('');
    setVisitDate('');
    setVisitTime('');
    setReason('');
    setStatus('scheduled');
    setIsEditorOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('admin_docs.confirm_delete', 'هل أنت متأكد من الحذف؟'))) {
      setVisits(visits.filter(v => v.id !== id));
    }
  };

  const changeStatus = (id: string, newStatus: Visit['status']) => {
    setVisits(visits.map(v => v.id === id ? { ...v, status: newStatus } : v));
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setEditingId(null);
    setVisitorName('');
    setVisitDate('');
    setVisitTime('');
    setReason('');
    setStatus('scheduled');
  };

  return {
    t,
    visits,
    isEditorOpen,
    visitorName, setVisitorName,
    visitDate, setVisitDate,
    visitTime, setVisitTime,
    reason, setReason,
    status, setStatus,
    handleSave,
    openEdit,
    openAdd,
    handleDelete,
    changeStatus,
    closeEditor,
    editingId,
  };
};
