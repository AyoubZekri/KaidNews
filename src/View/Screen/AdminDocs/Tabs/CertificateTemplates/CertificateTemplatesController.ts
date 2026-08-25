import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export interface CertificateTemplate {
  id: string;
  name: string;
  image: string; // Base64 or URL of the uploaded Canva template
}

const TEMPLATES_STORAGE_KEY = 'certificate_templates_data';

export const useCertificateTemplatesController = () => {
  const { t } = useTranslation();
  
  // Fake Initial Data or Load from LocalStorage
  const [templates, setTemplates] = useState<CertificateTemplate[]>(() => {
    const saved = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse templates from local storage', e);
      }
    }
    return [
      {
        id: '1',
        name: 'شهادة عمل (Work Certificate)',
        image: '' // empty for now, user will upload
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  }, [templates]);

  
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !image) {
      alert(t('admin_docs.fill_required', 'يرجى تعبئة جميع الحقول المطلوبة (بما في ذلك الصورة).'));
      return;
    }

    const newTemplate: CertificateTemplate = {
      id: editingId || Math.random().toString(),
      name,
      image,
    };

    if (editingId) {
      setTemplates(templates.map(t => t.id === editingId ? newTemplate : t));
    } else {
      setTemplates([newTemplate, ...templates]);
    }
    closeEditor();
  };

  const openEdit = (template: CertificateTemplate) => {
    setEditingId(template.id);
    setName(template.name);
    setImage(template.image);
    setIsEditorOpen(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setImage('');
    setIsEditorOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('admin_docs.confirm_delete', 'هل أنت متأكد من الحذف؟'))) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  const closeEditor = () => {
    setIsEditorOpen(false);
    setEditingId(null);
    setName('');
    setImage('');
  };

  return {
    t,
    templates,
    isEditorOpen,
    name,
    setName,
    image,
    setImage,
    handleSave,
    openEdit,
    openAdd,
    handleDelete,
    closeEditor,
    editingId,
  };
};
