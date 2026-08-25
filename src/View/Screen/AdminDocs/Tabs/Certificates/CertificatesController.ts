import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCertificateTemplatesController, type CertificateTemplate } from '../CertificateTemplates/CertificateTemplatesController';

export interface TextElement {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontColor: string;
  fontFamily: string;
  textAlign: 'left' | 'center' | 'right' | 'justify';
  fontWeight: 'normal' | 'bold';
}

export interface IssuedCertificate {
  id: string;
  templateId: string;
  templateName: string;
  image: string;
  referenceNumber: string;
  nameElement: TextElement;
  dateElement: TextElement;
  textElement: TextElement;
}

export const useCertificatesController = () => {
  const { t } = useTranslation();
  const { templates } = useCertificateTemplatesController();
  
  const [certificates, setCertificates] = useState<IssuedCertificate[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [certificateToPrint, setCertificateToPrint] = useState<IssuedCertificate | null>(null);

  // Form State
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  
  const [nameElement, setNameElement] = useState<TextElement>({
    text: '', x: 50, y: 40, fontSize: 32, fontColor: '#000000', fontFamily: 'Arial, sans-serif', textAlign: 'center', fontWeight: 'bold'
  });
  
  const [dateElement, setDateElement] = useState<TextElement>({
    text: new Date().toLocaleDateString('en-GB'), x: 20, y: 80, fontSize: 24, fontColor: '#000000', fontFamily: 'Arial, sans-serif', textAlign: 'center', fontWeight: 'normal'
  });

  const [textElement, setTextElement] = useState<TextElement>({
    text: '', x: 50, y: 60, fontSize: 28, fontColor: '#000000', fontFamily: 'Arial, sans-serif', textAlign: 'center', fontWeight: 'normal'
  });

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplateId || !nameElement.text) {
      alert(t('admin_docs.fill_required', 'يرجى ملء جميع الحقول المطلوبة'));
      return;
    }

    const template = templates.find(t => t.id === selectedTemplateId);
    if (!template) return;

    if (!template.image) {
      alert(t('admin_docs.no_image_in_template', 'هذا القالب لا يحتوي على صورة. الرجاء تعديل القالب وإضافة صورة.'));
      return;
    }

    const refNum = Math.random().toString(36).substring(2, 8).toUpperCase();

    const newCertificate: IssuedCertificate = {
      id: Math.random().toString(),
      templateId: template.id,
      templateName: template.name,
      image: template.image,
      referenceNumber: refNum,
      nameElement,
      dateElement,
      textElement
    };

    setCertificates([newCertificate, ...certificates]);
    closeForm();
  };

  const handlePrint = (certificate: IssuedCertificate) => {
    setCertificateToPrint(certificate);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('admin_docs.confirm_delete', 'هل أنت متأكد من الحذف؟'))) {
      setCertificates(certificates.filter(c => c.id !== id));
    }
  };

  const closeForm = () => {
    setIsAddOpen(false);
    setSelectedTemplateId('');
    setNameElement({ text: '', x: 50, y: 40, fontSize: 32, fontColor: '#000000', fontFamily: 'Arial, sans-serif', textAlign: 'center', fontWeight: 'bold' });
    setDateElement({ text: new Date().toLocaleDateString('en-GB'), x: 20, y: 80, fontSize: 24, fontColor: '#000000', fontFamily: 'Arial, sans-serif', textAlign: 'center', fontWeight: 'normal' });
    setTextElement({ text: '', x: 50, y: 60, fontSize: 28, fontColor: '#000000', fontFamily: 'Arial, sans-serif', textAlign: 'center', fontWeight: 'normal' });
  };

  return {
    t,
    templates,
    certificates,
    isAddOpen,
    setIsAddOpen,
    certificateToPrint,
    setCertificateToPrint,
    selectedTemplateId, setSelectedTemplateId,
    nameElement, setNameElement,
    dateElement, setDateElement,
    textElement, setTextElement,
    handleIssueSubmit,
    handlePrint,
    handleDelete,
    closeForm,
  };
};
