import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, Paperclip, FileText, Eye } from 'lucide-react';
import './EmployeeFilesTab.css'; // We will create this

interface EmployeeFile {
  id: string;
  name: string;
  documentName: string;
  dateAdded: string;
}

export const EmployeeFilesTab: React.FC = () => {
  const { t } = useTranslation();
  const [files, setFiles] = useState<EmployeeFile[]>([
    {
      id: '1',
      name: 'عقد العمل',
      documentName: 'contract_2026.pdf',
      dateAdded: '2026-08-01'
    }
  ]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newFile, setNewFile] = useState({ name: '', documentName: '' });

  const handleAddSubmit = () => {
    if (!newFile.name || !newFile.documentName) {
      alert(t('hr_files.fill_required'));
      return;
    }
    
    const file: EmployeeFile = {
      id: Date.now().toString(),
      name: newFile.name,
      documentName: newFile.documentName,
      dateAdded: new Date().toISOString().split('T')[0]
    };
    
    setFiles([file, ...files]);
    setNewFile({ name: '', documentName: '' });
    setIsAddDialogOpen(false);
  };

  return (
    <div className="files-container fade-in">
      <div className="files-header">
        <h2>{t('hr_files.title')}</h2>
        <button className="btn-add-file" onClick={() => setIsAddDialogOpen(true)}>
          <Plus size={18} />
          {t('hr_files.add_file')}
        </button>
      </div>

      <div className="files-grid">
        {files.map(file => (
          <div className="file-card" key={file.id}>
            <div className="file-card-icon">
              <FileText size={32} />
            </div>
            <div className="file-card-content">
              <h3>{file.name}</h3>
              <p className="file-date">{t('hr_files.date_added')} {file.dateAdded}</p>
            </div>
            <div className="file-card-actions">
              <button 
                className="btn-view-doc" 
                onClick={() => alert(`${t('hr_files.view_doc')}: ${file.documentName}`)}
              >
                <Eye size={16} />
                {t('hr_files.view_doc')}
              </button>
            </div>
          </div>
        ))}
        {files.length === 0 && (
          <div className="no-files-message">
            {t('hr_files.no_files')}
          </div>
        )}
      </div>

      {isAddDialogOpen && (
        <div className="file-dialog-overlay" onClick={() => setIsAddDialogOpen(false)}>
          <div className="file-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="file-dialog-header">
              <h3>{t('hr_files.add_file')}</h3>
              <button className="close-btn" onClick={() => setIsAddDialogOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="file-dialog-form">
              <div className="form-group">
                <label>{t('hr_files.file_name')}</label>
                <input 
                  type="text" 
                  value={newFile.name}
                  onChange={e => setNewFile({ ...newFile, name: e.target.value })}
                  placeholder={t('hr_files.file_name_placeholder')}
                />
              </div>

              <div className="form-group file-upload-wrapper">
                <label>{t('hr_files.document')}</label>
                <div className="custom-file-upload">
                  <input 
                    type="file" 
                    id="doc-upload"
                    className="file-upload-input"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setNewFile({ ...newFile, documentName: file.name });
                      } else {
                        setNewFile({ ...newFile, documentName: '' });
                      }
                    }}
                  />
                  <label htmlFor="doc-upload" className="file-upload-label">
                    <Paperclip size={18} />
                    <span>{newFile.documentName ? newFile.documentName : t('hr_files.choose_doc')}</span>
                  </label>
                </div>
              </div>
              
              <div className="file-dialog-actions">
                <button className="btn-cancel" onClick={() => setIsAddDialogOpen(false)}>{t('hr_files.cancel')}</button>
                <button className="btn-submit" onClick={handleAddSubmit}>{t('hr_files.save_file')}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
