import React, { useRef, useState } from 'react';
import { XCircle, Move, AlignLeft, AlignCenter, AlignRight, Bold, Type } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CertificateTemplate } from '../CertificateTemplates/CertificateTemplatesController';
import type { TextElement } from './CertificatesController';

interface Props {
  templates: CertificateTemplate[];
  selectedTemplateId: string;
  setSelectedTemplateId: (val: string) => void;
  nameElement: TextElement;
  setNameElement: (val: TextElement) => void;
  dateElement: TextElement;
  setDateElement: (val: TextElement) => void;
  textElement: TextElement;
  setTextElement: (val: TextElement) => void;
  handleIssueSubmit: (e: React.FormEvent) => void;
  closeForm: () => void;
}

export const IssueCertificateDialog: React.FC<Props> = ({
  templates, selectedTemplateId, setSelectedTemplateId, 
  nameElement, setNameElement,
  dateElement, setDateElement,
  textElement, setTextElement,
  handleIssueSubmit, closeForm
}) => {
  const { t } = useTranslation();
  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);
  
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'name' | 'date' | 'text' | null>(null);
  const [activeTab, setActiveTab] = useState<'name' | 'date' | 'text'>('name');

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    
    if (dragging === 'name') setNameElement({ ...nameElement, x, y });
    else if (dragging === 'date') setDateElement({ ...dateElement, x, y });
    else if (dragging === 'text') setTextElement({ ...textElement, x, y });
  };

  const handleMouseUp = () => setDragging(null);

  const renderTextSettings = (
    label: string, 
    element: TextElement, 
    setElement: (val: TextElement) => void,
    placeholder: string
  ) => (
    <div className="text-settings-panel" style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '15px' }}>
      <div className="form-group full-width" style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: '600', color: '#1e293b' }}>{label}</label>
        {activeTab === 'text' ? (
          <textarea 
            value={element.text} 
            onChange={e => setElement({ ...element, text: e.target.value })} 
            placeholder={placeholder}
            rows={4}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
        ) : (
          <input 
            type="text" 
            value={element.text} 
            onChange={e => setElement({ ...element, text: e.target.value })} 
            placeholder={placeholder}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px' }}>
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('admin_docs.font_family', 'نوع الخط')}</label>
          <select value={element.fontFamily} onChange={e => setElement({ ...element, fontFamily: e.target.value })} className="form-control" style={{ padding: '8px', borderRadius: '6px' }}>
            <option value="Arial, sans-serif">Arial</option>
            <option value="'Times New Roman', serif">Times New Roman</option>
            <option value="'Courier New', monospace">Courier New</option>
            <option value="'Tajawal', sans-serif">Tajawal</option>
            <option value="'Cairo', sans-serif">Cairo</option>
            <option value="'Amiri', serif">Amiri</option>
            <option value="'Readex Pro', sans-serif">Readex Pro</option>
            <option value="'Almarai', sans-serif">Almarai</option>
          </select>
        </div>
        
        <div className="form-group">
          <label style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('admin_docs.font_size', 'حجم الخط')}</label>
          <input type="number" value={element.fontSize} onChange={e => setElement({ ...element, fontSize: Number(e.target.value) })} min={10} max={150} style={{ padding: '8px', borderRadius: '6px' }} />
        </div>

        <div className="form-group">
          <label style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('admin_docs.font_color', 'اللون')}</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="color" value={element.fontColor} onChange={e => setElement({ ...element, fontColor: e.target.value })} style={{ width: '40px', height: '40px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer' }} />
            <span style={{ fontSize: '0.85rem', color: '#475569', fontFamily: 'monospace' }}>{element.fontColor}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
        <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: '6px', padding: '4px' }}>
          <button type="button" onClick={() => setElement({ ...element, textAlign: 'right' })} style={{ padding: '6px 10px', background: element.textAlign === 'right' ? '#fff' : 'transparent', borderRadius: '4px', border: 'none', cursor: 'pointer', boxShadow: element.textAlign === 'right' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }} title={t('admin_docs.align_right', 'محاذاة لليمين')}><AlignRight size={16} /></button>
          <button type="button" onClick={() => setElement({ ...element, textAlign: 'center' })} style={{ padding: '6px 10px', background: element.textAlign === 'center' ? '#fff' : 'transparent', borderRadius: '4px', border: 'none', cursor: 'pointer', boxShadow: element.textAlign === 'center' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }} title={t('admin_docs.align_center', 'توسيط')}><AlignCenter size={16} /></button>
          <button type="button" onClick={() => setElement({ ...element, textAlign: 'left' })} style={{ padding: '6px 10px', background: element.textAlign === 'left' ? '#fff' : 'transparent', borderRadius: '4px', border: 'none', cursor: 'pointer', boxShadow: element.textAlign === 'left' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }} title={t('admin_docs.align_left', 'محاذاة لليسار')}><AlignLeft size={16} /></button>
        </div>
        
        <button type="button" onClick={() => setElement({ ...element, fontWeight: element.fontWeight === 'bold' ? 'normal' : 'bold' })} style={{ padding: '6px 12px', background: element.fontWeight === 'bold' ? '#eef2ff' : '#f1f5f9', color: element.fontWeight === 'bold' ? '#4f46e5' : '#64748b', borderRadius: '6px', border: '1px solid', borderColor: element.fontWeight === 'bold' ? '#c7d2fe' : '#cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Bold size={16} /> <span>{t('admin_docs.bold', 'عريض')}</span>
        </button>
      </div>
    </div>
  );

  const renderDraggable = (id: 'name' | 'date' | 'text', element: TextElement, defaultText: string) => (
    <div
      onMouseDown={() => {
        setDragging(id);
        setActiveTab(id);
      }}
      style={{
        position: 'absolute',
        left: `${element.x}%`,
        top: `${element.y}%`,
        transform: 'translate(-50%, -50%)',
        cursor: 'move',
        padding: '8px 12px',
        border: dragging === id ? '2px dashed #EF4444' : (activeTab === id ? '2px solid #3b82f6' : '1px dashed transparent'),
        background: dragging === id ? 'rgba(239, 68, 68, 0.1)' : (activeTab === id ? 'rgba(59, 130, 246, 0.05)' : 'transparent'),
        fontWeight: element.fontWeight,
        fontSize: `${element.fontSize}px`,
        color: element.fontColor,
        fontFamily: element.fontFamily,
        textAlign: element.textAlign,
        userSelect: 'none',
        whiteSpace: 'pre-wrap',
        minWidth: id === 'text' ? '300px' : 'auto',
        maxWidth: id === 'text' ? '80%' : 'auto',
        lineHeight: 1.5,
        borderRadius: '8px',
        transition: 'border 0.2s, background 0.2s',
        zIndex: activeTab === id ? 10 : 1
      }}
    >
      {element.text || defaultText}
    </div>
  );

  return (
    <div className="modal-overlay fade-in" onClick={closeForm} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onMouseMove={handleMouseMove} style={{ zIndex: 9999 }}>
      <div className="modal-content large" onClick={e => e.stopPropagation()} style={{ maxWidth: '1200px', padding: 0, overflow: 'hidden', borderRadius: '16px', display: 'flex', flexDirection: 'column', height: '90vh' }}>
        <div className="modal-header" style={{ padding: '20px 24px', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Type size={20} />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>{t('admin_docs.issue_certificate', 'إصدار شهادة متقدم')}</h3>
          </div>
          <button type="button" className="close-btn" onClick={closeForm} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '50%', padding: '8px', cursor: 'pointer', color: '#64748b' }}>
            <XCircle size={20} />
          </button>
        </div>
        
        <form onSubmit={handleIssueSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body" style={{ display: 'flex', flex: 1, overflow: 'hidden', padding: 0 }}>
            {/* Left Sidebar: Controls */}
            <div style={{ width: '400px', background: '#fff', borderRight: '1px solid #e2e8f0', overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group full-width">
                <label style={{ fontWeight: 'bold', color: '#1e293b' }}>{t('admin_docs.certificate_type', 'نوع الشهادة (القالب)')}</label>
                <select value={selectedTemplateId} onChange={e => setSelectedTemplateId(e.target.value)} required className="form-control" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%', marginTop: '8px', fontSize: '1rem' }}>
                  <option value="">{t('admin_docs.select_template', '-- اختيار القالب --')}</option>
                  {templates.map(tmp => (
                    <option key={tmp.id} value={tmp.id}>{tmp.name}</option>
                  ))}
                </select>
              </div>

              {selectedTemplateId && (
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '5px', background: '#f1f5f9', padding: '5px', borderRadius: '10px' }}>
                    <button type="button" onClick={() => setActiveTab('name')} style={{ flex: 1, padding: '10px', border: 'none', background: activeTab === 'name' ? '#fff' : 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'name' ? 'bold' : 'normal', color: activeTab === 'name' ? '#0f172a' : '#64748b', boxShadow: activeTab === 'name' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>{t('admin_docs.name', 'الإسم')}</button>
                    <button type="button" onClick={() => setActiveTab('date')} style={{ flex: 1, padding: '10px', border: 'none', background: activeTab === 'date' ? '#fff' : 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'date' ? 'bold' : 'normal', color: activeTab === 'date' ? '#0f172a' : '#64748b', boxShadow: activeTab === 'date' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>{t('admin_docs.date', 'التاريخ')}</button>
                    <button type="button" onClick={() => setActiveTab('text')} style={{ flex: 1, padding: '10px', border: 'none', background: activeTab === 'text' ? '#fff' : 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'text' ? 'bold' : 'normal', color: activeTab === 'text' ? '#0f172a' : '#64748b', boxShadow: activeTab === 'text' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}>{t('admin_docs.text', 'النص')}</button>
                  </div>

                  {activeTab === 'name' && renderTextSettings(t('admin_docs.employee_recipient_name', 'إسم الموظف / المستلم'), nameElement, setNameElement, t('admin_docs.enter_name', 'أدخل الإسم...'))}
                  {activeTab === 'date' && renderTextSettings(t('admin_docs.issue_date', 'تاريخ الإصدار'), dateElement, setDateElement, t('admin_docs.enter_date', 'أدخل التاريخ...'))}
                  {activeTab === 'text' && renderTextSettings(t('admin_docs.certificate_format', 'صيغة الشهادة'), textElement, setTextElement, t('admin_docs.enter_certificate_text', 'أدخل نص الشهادة هنا...'))}
                </div>
              )}
            </div>

            {/* Right Area: Preview */}
            <div style={{ flex: 1, background: '#e2e8f0', display: 'flex', flexDirection: 'column', padding: '24px', overflowY: 'auto', alignItems: 'center' }}>
              {!selectedTemplateId ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '1.1rem' }}>
                  {t('admin_docs.select_template_to_start', 'يرجى تحديد قالب الشهادة للبدء وإضافة النصوص')}
                </div>
              ) : (
                <div style={{ width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', background: '#fff', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', alignSelf: 'flex-start' }}>
                    <Move size={18} style={{ color: '#EF4444' }} />
                    <span style={{ fontSize: '0.95rem' }}>{t('admin_docs.drag_elements', 'اسحب النصوص لتحديد مكانها على الشهادة بدقة')}</span>
                  </div>
                  
                  {selectedTemplate?.image && (
                    <div 
                      ref={imageContainerRef}
                      style={{ 
                        position: 'relative', 
                        width: '100%', 
                        background: '#fff',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                        border: '1px solid #cbd5e1'
                      }}
                    >
                      <img 
                        src={selectedTemplate.image} 
                        alt="Template" 
                        style={{ width: '100%', display: 'block', pointerEvents: 'none' }} 
                      />
                      
                      {renderDraggable('name', nameElement, '[إسم المستلم]')}
                      {renderDraggable('date', dateElement, '[التاريخ]')}
                      {renderDraggable('text', textElement, '[نص الشهادة]')}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="modal-footer" style={{ padding: '20px 24px', background: '#fff', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
            <button type="button" className="secondary-btn" onClick={closeForm} style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: 'bold' }}>{t('admin_docs.cancel', 'إلغاء')}</button>
            <button type="submit" className="primary-btn" style={{ padding: '10px 32px', borderRadius: '8px', fontWeight: 'bold', background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)', color: 'white', border: 'none', boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.3)' }}>{t('admin_docs.save', 'حفظ وإصدار')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

