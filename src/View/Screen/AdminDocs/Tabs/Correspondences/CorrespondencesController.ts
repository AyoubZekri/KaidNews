import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface Correspondence {
  id: string;
  title: string;
  subject: string;
  date: string;
}

export const useCorrespondencesController = () => {
  const { t } = useTranslation();
  const [correspondences, setCorrespondences] = useState<Correspondence[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [correspondenceToPrint, setCorrespondenceToPrint] = useState<Correspondence | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subject) {
      alert(t('admin_docs.fill_required', 'يرجى ملء جميع الحقول المطلوبة'));
      return;
    }

    const newCorrespondence: Correspondence = {
      id: editingId || Math.random().toString(),
      title,
      subject,
      date: new Date().toISOString().split('T')[0],
    };

    if (editingId) {
      setCorrespondences(correspondences.map(c => c.id === editingId ? newCorrespondence : c));
    } else {
      setCorrespondences([newCorrespondence, ...correspondences]);
    }
    
    closeForm();
  };

  const handlePrint = (correspondence: Correspondence) => {
    setCorrespondenceToPrint(correspondence);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const openEdit = (correspondence: Correspondence) => {
    setEditingId(correspondence.id);
    setTitle(correspondence.title);
    setSubject(correspondence.subject);
    setIsAddOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('admin_docs.confirm_delete', 'هل أنت متأكد من الحذف؟'))) {
      setCorrespondences(correspondences.filter(c => c.id !== id));
    }
  };

  const closeForm = () => {
    setIsAddOpen(false);
    setEditingId(null);
    setTitle('');
    setSubject('');
  };

  return {
    t,
    correspondences,
    isAddOpen,
    setIsAddOpen,
    correspondenceToPrint,
    setCorrespondenceToPrint,
    title,
    setTitle,
    subject,
    setSubject,
    handleAddSubmit,
    handlePrint,
    openEdit,
    handleDelete,
    closeForm,
    editingId,
  };
};
