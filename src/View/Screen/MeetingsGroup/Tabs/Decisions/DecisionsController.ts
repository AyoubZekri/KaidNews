import { useState, useEffect } from 'react';

export type DecisionStatus = 'pending' | 'in-progress' | 'completed';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Decision {
  id: string;
  meetingId: string;
  category?: string;
  type?: 'normal' | 'checklist';
  checklistItems?: ChecklistItem[];
  text: string;
  assigneeIds: string[];
  deadline?: string;
  progress: number; // 0 to 100
}

export function useDecisionsController() {
  const [decisions, setDecisions] = useState<Decision[]>(() => {
    const saved = localStorage.getItem('kaidnews_decisions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('kaidnews_decisions', JSON.stringify(decisions));
  }, [decisions]);

  const addDecision = (decision: Omit<Decision, 'id'>) => {
    const newDecision = { ...decision, id: Date.now().toString() };
    setDecisions([newDecision, ...decisions]);
  };

  const updateDecision = (id: string, updatedFields: Partial<Decision>) => {
    setDecisions(decisions.map(d => d.id === id ? { ...d, ...updatedFields } : d));
  };

  const deleteDecision = (id: string) => {
    setDecisions(decisions.filter(d => d.id !== id));
  };

  const updateProgress = (id: string, newProgress: number) => {
    const clampedProgress = Math.min(100, Math.max(0, newProgress));
    updateDecision(id, { progress: clampedProgress });
  };

  const toggleChecklistItem = (decisionId: string, itemId: string) => {
    const decision = decisions.find(d => d.id === decisionId);
    if (!decision || decision.type !== 'checklist' || !decision.checklistItems) return;
    
    const updatedItems = decision.checklistItems.map(item => 
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    
    const checkedCount = updatedItems.filter(i => i.checked).length;
    const totalCount = updatedItems.length;
    const progress = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
    
    updateDecision(decisionId, { checklistItems: updatedItems, progress });
  };

  const getDecisionsByMeeting = (meetingId: string) => {
    return decisions.filter(d => d.meetingId === meetingId);
  };

  const [selectedMeetingId, setSelectedMeetingId] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [readingDecision, setReadingDecision] = useState<Decision | null>(null);
  const [detailsDecision, setDetailsDecision] = useState<Decision | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [formData, setFormData] = useState<Omit<Decision, 'id'>>({
    meetingId: '',
    category: '',
    type: 'normal',
    text: '',
    checklistItems: [],
    assigneeIds: [],
    progress: 0
  });

  const existingCategories = Array.from(new Set(decisions.map(d => d.category).filter(Boolean))) as string[];

  const filteredDecisions = selectedMeetingId 
    ? decisions.filter(d => d.meetingId === selectedMeetingId) 
    : decisions;

  const openAdd = () => {
    setEditingId(null);
    setFormData({
      meetingId: selectedMeetingId || '',
      category: '',
      type: 'normal',
      text: '',
      checklistItems: [],
      assigneeIds: [],
      progress: 0
    });
    setNewItemText('');
    setIsModalOpen(true);
  };

  const openEdit = (decision: Decision) => {
    setEditingId(decision.id);
    setFormData({ ...decision });
    setNewItemText('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let submissionData = { ...formData };
    
    if (submissionData.type === 'checklist' && !submissionData.text) {
      submissionData.text = 'قرار مهام متعددة (Checklist)';
    }
    
    if (!submissionData.meetingId || !submissionData.text || submissionData.assigneeIds.length === 0) return;

    if (editingId) {
      updateDecision(editingId, submissionData);
    } else {
      addDecision(submissionData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا القرار؟')) {
      deleteDecision(id);
    }
  };

  return {
    decisions,
    addDecision,
    updateDecision,
    deleteDecision,
    updateProgress,
    toggleChecklistItem,
    getDecisionsByMeeting,
    
    selectedMeetingId, setSelectedMeetingId,
    isModalOpen, setIsModalOpen,
    editingId, setEditingId,
    readingDecision, setReadingDecision,
    detailsDecision, setDetailsDecision,
    newItemText, setNewItemText,
    formData, setFormData,
    existingCategories,
    filteredDecisions,
    openAdd,
    openEdit,
    handleSubmit,
    handleDelete
  };
}
