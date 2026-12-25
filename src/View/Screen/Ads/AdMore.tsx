import React from 'react';
import { CalendarClock, Clock, FileText, Mail, MapPin, Phone, User, X, type LucideIcon } from 'lucide-react';
import { dayText, ended, fileName, isPdf, leftOf, money, TYPE_LABEL, TYPES, type Ad } from './adsModel';

/** How much of its price is paid (0 – 100) */
const paidPart = (a: Ad) => (a.price > 0 ? Math.min(100, Math.round(((a.paid ?? 0) / a.price) * 100)) : 100);

/**
 * An ad opened (its card tapped, or its window on a computer): what is paid and left, its picture or file, then everything else it has, each
 * on a line of its own; who added it and when, at the bottom. `onFile` opens its picture or file.
 */
export const AdMore: React.FC<{ a: Ad; onFile: () => void }> = ({ a, onFile }) => {
  const [day, time] = (a.created_at || '').split(' ');
  const part = paidPart(a);
  const left = leftOf(a);
  const lines: { icon: LucideIcon; label: string; value: string | null; ltr?: boolean; tone?: string }[] = [
    { icon: CalendarClock, label: ended(a) ? 'انتهى العقد' : 'انتهاء العقد', value: a.contract_end && dayText(a.contract_end), ltr: true, tone: ended(a) ? 'over' : undefined },
    { icon: User, label: 'الممثل القانوني', value: a.legal_rep },
    { icon: Phone, label: 'الهاتف', value: a.phone, ltr: true },
    { icon: Mail, label: 'البريد', value: a.email, ltr: true },
    { icon: MapPin, label: 'العنوان', value: a.address },
  ];
  const shown = lines.filter(l => l.value);
  const file = {
    title: fileName(a.image),
    onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); onFile(); },
  };
  return (
    <div className="ad-more-in">
      <div className="ad-sum">
        <div className="ad-sum-row">
          <span><small>المدفوع</small><b className="paid">{money(a.paid)}</b></span>
          <span><small>الباقي</small><b className={left > 0 ? 'left' : 'paid'}>{money(left)}</b></span>
        </div>
        <div className="ad-bar" role="progressbar" aria-valuenow={part} aria-valuemin={0} aria-valuemax={100} aria-label="المدفوع"><i style={{ width: `${part}%` }} /></div>
      </div>

      {a.image && (isPdf(a.image)
        ? <button type="button" className="ad-more-file" {...file}><FileText size={18} /><span dir="ltr">{fileName(a.image)}</span></button>
        : <button type="button" className="ad-more-pic" aria-label="عرض الصورة" {...file}><img src={a.image} alt="" loading="lazy" /></button>)}

      {shown.length > 0 && (
        <dl className="ad-lines">
          {shown.map(l => (
            <div key={l.label}>
              <span className={`ad-line-icon ${l.tone ?? ''}`}><l.icon size={16} /></span>
              <dt>{l.label}</dt>
              <dd className={l.tone}>{l.ltr ? <bdi dir="ltr">{l.value}</bdi> : l.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {(a.created_by || day) && (
        <footer className="ad-by">
          <Clock size={13} />
          {a.created_by && <span>{a.created_by}</span>}
          {day && <bdi dir="ltr">{dayText(day)}{time ? ` ${time}` : ''}</bdi>}
        </footer>
      )}
    </div>
  );
};

/** The computer's: an ad's details in a window */
export const AdView: React.FC<{ a: Ad; onFile: () => void; onClose: () => void }> = ({ a, onFile, onClose }) => {
  const Icon = TYPES.find(t => t.value === a.type)!.icon;
  return (
    <div className="eq-dialog-overlay" onClick={onClose}>
      <div className="eq-dialog-content form-dialog tc-dialog" role="dialog" aria-modal="true" aria-label={a.name} onClick={e => e.stopPropagation()}>
        <div className="eq-dialog-header">
          <div className="eq-dialog-title-wrapper">
            <Icon size={24} className="eq-dialog-icon" />
            <h2>{a.name}</h2>
          </div>
          <button className="eq-close-btn" onClick={onClose} type="button" aria-label="إغلاق"><X size={24} /></button>
        </div>
        <div className="eq-dialog-body tc-form ad-view">
          <div className="ad-view-top"><span className={`tc-badge ad-type ${a.type}`}><Icon size={14} /> {TYPE_LABEL[a.type]}</span><b className="ad-price">{money(a.price)}</b></div>
          <AdMore a={a} onFile={onFile} />
        </div>
      </div>
    </div>
  );
};
