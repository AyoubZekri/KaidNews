import { useState, useEffect } from 'react';
import { mockEmployees } from '../Meetings/MeetingsController';

export interface Equipment {
  id: string;
  name: string;
}

export const mockEquipment: Equipment[] = [
  { id: '1', name: 'طابعة (Printer)' },
  { id: '2', name: 'حاسوب مكتبي (Desktop PC)' },
  { id: '3', name: 'حاسوب محمول (Laptop)' },
  { id: '4', name: 'شاشة (Monitor)' },
  { id: '5', name: 'كرسي مكتب (Office Chair)' },
  { id: '6', name: 'مكتب خشبي (Wooden Desk)' },
  { id: '7', name: 'مكيف هواء (Air Conditioner)' },
];

export interface DamagedItem {
  id: string;
  equipmentId: string;
  quantity: number;
  reason: string;
  remark: string;
}

export interface DamageReport {
  id: string;
  date: string;
  concernedMemberIds: string[];
  damagedItems: DamagedItem[];
  isApproved: boolean;
}

export function useDamageReportsController() {
  const [reports, setReports] = useState<DamageReport[]>(() => {
    const saved = localStorage.getItem('kaidnews_damage_reports');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('kaidnews_damage_reports', JSON.stringify(reports));
  }, [reports]);

  // View States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailsReport, setDetailsReport] = useState<DamageReport | null>(null);
  
  // Form States
  const [formData, setFormData] = useState<Omit<DamageReport, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    concernedMemberIds: [],
    damagedItems: [],
    isApproved: false
  });

  const openAdd = () => {
    setEditingId(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      concernedMemberIds: [],
      damagedItems: [],
      isApproved: false
    });
    setIsModalOpen(true);
  };

  const openEdit = (report: DamageReport) => {
    setEditingId(report.id);
    setFormData({ ...report });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.concernedMemberIds.length === 0 || formData.damagedItems.length === 0) return;

    if (editingId) {
      setReports(reports.map(r => r.id === editingId ? { ...formData, id: editingId } : r));
    } else {
      const newReport: DamageReport = {
        ...formData,
        id: Date.now().toString(),
      };
      setReports([newReport, ...reports]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المحضر؟')) {
      setReports(reports.filter(r => r.id !== id));
    }
  };

  const approveReport = (id: string) => {
    if (window.confirm('هل تصادق على محضر الإتلاف هذا؟ (هذا الإجراء نهائي)')) {
      setReports(reports.map(r => r.id === id ? { ...r, isApproved: true } : r));
    }
  };

  // Damaged Items Form Helpers
  const addDamagedItem = () => {
    setFormData({
      ...formData,
      damagedItems: [
        ...formData.damagedItems,
        { id: Date.now().toString(), equipmentId: '', quantity: 1, reason: '', remark: '' }
      ]
    });
  };

  const updateDamagedItem = (index: number, updates: Partial<DamagedItem>) => {
    const newItems = [...formData.damagedItems];
    newItems[index] = { ...newItems[index], ...updates };
    setFormData({ ...formData, damagedItems: newItems });
  };

  const removeDamagedItem = (index: number) => {
    const newItems = formData.damagedItems.filter((_, i) => i !== index);
    setFormData({ ...formData, damagedItems: newItems });
  };

  const toggleMember = (memberId: string) => {
    const current = formData.concernedMemberIds;
    if (current.includes(memberId)) {
      setFormData({ ...formData, concernedMemberIds: current.filter(id => id !== memberId) });
    } else {
      setFormData({ ...formData, concernedMemberIds: [...current, memberId] });
    }
  };

  return {
    reports,
    mockEquipment,
    mockEmployees,
    
    isModalOpen, setIsModalOpen,
    editingId, setEditingId,
    detailsReport, setDetailsReport,
    formData, setFormData,
    
    openAdd,
    openEdit,
    handleSubmit,
    handleDelete,
    approveReport,
    
    addDamagedItem,
    updateDamagedItem,
    removeDamagedItem,
    toggleMember
  };
}
