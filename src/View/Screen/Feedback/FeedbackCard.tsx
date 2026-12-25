import React, { useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, Paperclip, Reply, Clock } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import { fileUrl } from '../../../LinkApi';
import { authorName, KIND_LABEL, type FeedbackItem } from './feedbackModel';

/** Stops a press on a button inside the card from choosing the card or opening it */
const own = {
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
  onClick: (e: React.MouseEvent) => e.stopPropagation(),
};

/**
 * One complaint, suggestion or request as a card: its kind and the text. A tap opens it (it grows: the whole text, the
 * file, who sent it and when) and closes it again; its answer, if any, is shown with the icon beside.
 */
export const FeedbackCard: React.FC<{ f: FeedbackItem; picked: boolean; open: boolean; press: React.HTMLAttributes<HTMLElement> }> = ({ f, picked, open, press }) => {
  // Its sender sees the answer at once; others with the icon beside
  const [showReply, setShowReply] = useState(f.mine);
  // Opened: the text's whole height, so it grows (and shrinks back) to just that
  const text = useRef<HTMLParagraphElement>(null);
  const [full, setFull] = useState<number | null>(null);
  useLayoutEffect(() => { if (open && text.current) setFull(text.current.scrollHeight); }, [open, f.body]);
  const photo = f.author?.photo;
  return (
    <article className={`fb-card ${f.kind} ${picked ? 'picked' : ''} ${open ? 'open' : ''}`} aria-expanded={open} {...press}>
      <header className="fb-card-top">
        <span className={`fb-kind ${f.kind}`}>{KIND_LABEL[f.kind]}</span>
        {f.attachment && !open && <Paperclip size={15} className="fb-card-clip" aria-label="مرفق" />}
        {picked && <CheckCircle2 size={20} className="fb-card-check" />}
        {f.reply && (
          <button
            type="button"
            className={`fb-card-reply-btn ${showReply ? 'on' : ''}`}
            title={showReply ? 'إخفاء الرد' : 'عرض الرد'}
            aria-label={showReply ? 'إخفاء الرد' : 'عرض الرد'}
            aria-pressed={showReply}
            {...own}
            onClick={e => { e.stopPropagation(); setShowReply(v => !v); }}
          >
            <Reply size={16} />
          </button>
        )}
      </header>

      <div className="fb-card-body" style={open && full ? { maxHeight: full } : undefined}>
        <p className="fb-card-text" ref={text}>{f.body}</p>
      </div>

      {/* Opened: the file */}
      {f.attachment && (
        <div className="fb-card-more file">
          <div>
            <a className="fb-file" href={f.attachment} target="_blank" rel="noreferrer" {...own}><Paperclip size={16} /><span>المرفق</span></a>
          </div>
        </div>
      )}

      {/* The answer, with the icon beside */}
      {f.reply && (
        <div className={`fb-card-more ${showReply ? 'shown' : ''}`}>
          <div>
            <div className="fb-card-reply">
              <Reply size={14} />
              <span><b>{f.replied_by || 'الرد'}</b>{f.reply}</span>
            </div>
          </div>
        </div>
      )}

      {/* Opened: who sent it and when */}
      <div className="fb-card-more file">
        <div>
          <footer className="fb-card-foot">
            <img className="fb-card-avatar" src={photo ? fileUrl(photo) : defaultAvatar} alt="" onError={e => { e.currentTarget.src = defaultAvatar; }} />
            <span className="fb-card-who">
              <strong>{authorName(f)}</strong>
              <small dir="ltr"><Clock size={11} /> {f.created_at?.slice(0, 16).replace(/^(\d+)-(\d+)-(\d+)/, '$3/$2/$1')}</small>
            </span>
          </footer>
        </div>
      </div>
    </article>
  );
};
