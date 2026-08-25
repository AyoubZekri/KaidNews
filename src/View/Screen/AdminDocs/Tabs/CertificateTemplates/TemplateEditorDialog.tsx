import React from 'react';
import { XCircle, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
  name: string;
  setName: (val: string) => void;
  image: string;
  setImage: (val: string) => void;
  handleSave: (e: React.FormEvent) => void;
  closeEditor: () => void;
  isEditing: boolean;
}

export const TemplateEditorDialog: React.FC<Props> = ({
  name, setName, image, setImage, handleSave, closeEditor, isEditing
}) => {
  const { t } = useTranslation();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="modal-overlay" onClick={closeEditor}>
      <div className="modal-content large" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSave}>
          <div className="modal-header">
            <h3>{isEditing ? t('admin_docs.edit_template', 'تعديل القالب') : t('admin_docs.add_template', 'إضافة قالب')}</h3>
            <button type="button" className="close-btn" onClick={closeEditor}>
              <XCircle size={20} />
            </button>
          </div>
          <div className="modal-body form-grid">
            <div className="form-group full-width">
              <label>{t('admin_docs.template_name', 'اسم القالب')}</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            
            <div className="form-group full-width">
              <label>{t('admin_docs.template_image', 'صورة القالب (من Canva أو غيره)')}</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange}
                  id="template-image-upload"
                  style={{ display: 'none' }}
                />
                <label 
                  htmlFor="template-image-upload"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    padding: '12px', background: '#f8fafc', border: '2px dashed #cbd5e1', 
                    borderRadius: '8px', cursor: 'pointer', color: '#475569'
                  }}
                >
                  <Upload size={20} />
                  <span>{t('admin_docs.upload_image', 'اختر صورة للقالب')}</span>
                </label>
                {image && (
                  <div style={{ marginTop: '10px', textAlign: 'center', background: '#f1f5f9', padding: '10px', borderRadius: '8px' }}>
                    <img src={image} alt="Template Preview" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={closeEditor}>{t('admin_docs.cancel', 'إلغاء')}</button>
            <button type="submit" className="primary-btn">{t('admin_docs.save', 'حفظ')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
