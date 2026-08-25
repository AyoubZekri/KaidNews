import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

export type CoverageDecision = 'pending' | 'cover' | 'no_cover';

export interface AgendaEvent {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  details: string;
  needsDecision: boolean;
  coverageDecision: CoverageDecision;
  assignedTeam: string[];
  assignedEquipment: string[];
}

// Mock Data
export const mockTeamMembers = [
  { id: '1', name: 'أحمد محمود', role: 'صحفي' },
  { id: '2', name: 'سارة خالد', role: 'مراسل' },
  { id: '3', name: 'يوسف جمال', role: 'مصور' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
    { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },
  { id: '4', name: 'منى محمد', role: 'منتج' },

];

export const mockEquipment = [
  { id: '1', name: 'كاميرا فيديو 4K' },
  { id: '2', name: 'طقم إضاءة محمول' },
  { id: '3', name: 'ميكروفون لاسلكي' },
  { id: '4', name: 'طائرة بدون طيار (درون)' },
];

export const useAgendaController = () => {
  const { t } = useTranslation();
  
  const [events, setEvents] = useState<AgendaEvent[]>([
    {
      id: '1',
      name: 'مؤتمر صحفي لوزارة الصحة',
      date: '2026-08-25',
      time: '10:00',
      location: 'مقر الوزارة، العاصمة',
      details: 'إعلان عن خطة صحية جديدة ومستجدات القطاع.',
      needsDecision: true,
      coverageDecision: 'pending',
      assignedTeam: [],
      assignedEquipment: [],
    },
    {
      id: '2',
      name: 'نهائي كأس الرابطة',
      date: '2026-08-28',
      time: '20:00',
      location: 'الملعب الأولمبي',
      details: 'تغطية المباراة النهائية وتسليم الكأس.',
      needsDecision: true,
      coverageDecision: 'cover',
      assignedTeam: ['1', '3'],
      assignedEquipment: ['1', '3'],
    }
  ]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<AgendaEvent>>({});

  const filteredEvents = useMemo(() => {
    return events.filter(e => 
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [events, searchQuery]);

  const openAdd = () => {
    setFormData({
      name: '',
      date: '',
      time: '',
      location: '',
      details: '',
      needsDecision: true,
      coverageDecision: 'pending',
      assignedTeam: [],
      assignedEquipment: [],
    });
    setEditingId(null);
    setIsEditorOpen(true);
  };

  const openEdit = (event: AgendaEvent) => {
    setFormData(event);
    setEditingId(event.id);
    setIsEditorOpen(true);
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setFormData({});
    setEditingId(null);
  };

  const handleSave = () => {
    if (editingId) {
      setEvents(events.map(e => e.id === editingId ? { ...e, ...(formData as AgendaEvent) } : e));
    } else {
      const newEvent: AgendaEvent = {
        ...(formData as AgendaEvent),
        id: Math.random().toString(36).substr(2, 9),
      };
      setEvents([newEvent, ...events]);
    }
    closeEditor();
  };

  const handleDelete = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  const handleCoverageDecisionChange = (id: string, decision: CoverageDecision) => {
    setEvents(events.map(e => e.id === id ? { ...e, coverageDecision: decision } : e));
  };

  return {
    t,
    events,
    filteredEvents,
    searchQuery,
    setSearchQuery,
    isEditorOpen,
    formData,
    setFormData,
    openAdd,
    openEdit,
    closeEditor,
    handleSave,
    handleDelete,
    handleCoverageDecisionChange,
  };
};
