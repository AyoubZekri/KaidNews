import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Clock, FileText, Download, Loader2 } from 'lucide-react';
import { isImage, type Coverage } from './coverage_model';

const isPdf = (url: string) => /\.pdf($|[?#])/i.test(url);

/**
 * A coverage's picture or file in a window: a picture its size; a file (the computer's: a phone opens it itself) — a
 * PDF in its frame, another (Word, Excel…) a card to open. Its name and its time above.
 */
export const CoverageFileDialog: React.FC<{ cv: Coverage; onClose: () => void }> = ({ cv, onClose }) => {
  const url = cv.poster || '';
  const image = isImage(url);
  const pdf = !image && isPdf(url);
  const name = decodeURIComponent(url.split('/').pop()?.split(/[?#]/)[0] || '');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className={`cvf-overlay ${image ? 'image' : 'file'}`} onClick={onClose}>
      <div className={`cvf-dialog ${image ? 'image' : pdf ? 'pdf' : 'file'}`} role="dialog" aria-modal="true" aria-label={cv.title} onClick={e => e.stopPropagation()}>
        <header className="cvf-head">
          <div className="cvf-title">
            <strong>{cv.title}</strong>
            <span dir="ltr"><Clock size={13} />{cv.from}</span>
          </div>
          <button type="button" className="cvf-close" onClick={onClose} aria-label="إغلاق"><X size={20} /></button>
        </header>

        {image && (
          <div className="cvf-image">
            {!loaded && <Loader2 size={28} className="tk-spin cvf-wait" />}
            <img src={url} alt={cv.title} onLoad={() => setLoaded(true)} className={loaded ? 'on' : ''} />
          </div>
        )}
        {pdf && <iframe className="cvf-frame" src={url} title={cv.title} />}
        {!image && !pdf && (
          <div className="cvf-file">
            <span className="cvf-file-icon"><FileText size={38} /></span>
            <span className="cvf-file-name" dir="ltr">{name}</span>
            <a className="cvf-open" href={url} target="_blank" rel="noopener noreferrer" download>
              <Download size={16} />فتح الملف
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};
