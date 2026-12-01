import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import './MobileSelect.css';

export interface MobileSelectOption {
  value: string;
  label: string;
  hint?: string;   // small badge, e.g. a position code
  group?: string;  // options with the same group are listed under one heading
}

interface MobileSelectProps {
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
  value: string;
  options: MobileSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  /** Custom element that opens the list, in place of the default labelled field */
  renderTrigger?: (open: () => void) => React.ReactNode;
  /** KaidNews: the searched text can be picked as it is (a value not in the list) */
  allowCustom?: boolean;
}

/**
 * OEO's select (KaidNews: every dropdown of the app). A computer: a normal list under the field. A phone: a sheet from
 * the bottom of the screen (drawn on the page itself, above every window).
 */
export const MobileSelect: React.FC<MobileSelectProps> = ({
  label, icon: Icon, value, options, onChange, placeholder = 'اختر', searchable, renderTrigger, allowCustom,
}) => {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.value === value);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    // A computer: a click outside the field closes its list
    const onDown = (e: MouseEvent) => { if (!mobile && boxRef.current && !boxRef.current.contains(e.target as Node)) close(); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, [open, mobile]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, MobileSelectOption[]>();
    options
      .filter(o => !q || o.label.toLowerCase().includes(q) || o.hint?.toLowerCase().includes(q))
      .forEach(o => map.set(o.group || '', [...(map.get(o.group || '') || []), o]));
    return [...map.entries()];
  }, [options, query]);

  const pick = (v: string) => {
    onChange(v);
    close();
  };

  const typed = query.trim();
  const list = (
    <>
      {searchable && (
        <label className="ms-search">
          <Search size={16} />
          <input type="search" placeholder="ابحث..." value={query} onChange={e => setQuery(e.target.value)} autoFocus={!mobile} />
        </label>
      )}
      <div className="ms-options">
        {/* A typed value not in the list: picked as it is */}
        {allowCustom && typed && !options.some(o => o.label === typed) && (
          <button type="button" role="option" aria-selected={false} className="ms-option" onClick={() => pick(typed)}>
            <span className="ms-option-label">استخدام «{typed}»</span>
          </button>
        )}
        {groups.length === 0 && !(allowCustom && typed) && <p className="ms-empty">لا توجد نتائج</p>}
        {groups.map(([group, items]) => (
          <div key={group || 'default'} className="ms-group">
            {group && <span className="ms-group-title">{group}</span>}
            {items.map(o => (
              <button
                key={o.value || 'none'}
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`ms-option ${o.value === value ? 'selected' : ''}`}
                onClick={() => pick(o.value)}
              >
                {o.hint && <span className="ms-option-hint">{o.hint}</span>}
                <span className="ms-option-label">{o.label}</span>
                {o.value === value && <Check size={18} className="ms-check" />}
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );

  return (
    <div ref={boxRef} className={renderTrigger ? 'ms-custom' : 'ms-field'} style={{ position: 'relative' }}>
      {renderTrigger ? renderTrigger(() => setOpen(o => !o)) : (
        <>
          <span className="ms-label">{label}</span>
          <button type="button" className={`ms-trigger ${selected?.value ? 'has-value' : ''} ${open ? 'open' : ''}`} onClick={() => setOpen(o => !o)}>
            {Icon && <Icon size={18} />}
            <span className="ms-value">{selected?.label || placeholder}</span>
            {selected?.hint && <span className="ms-hint">{selected.hint}</span>}
            <ChevronDown size={18} className="ms-chevron" />
          </button>
        </>
      )}

      {/* A computer: the list under the field */}
      {open && !mobile && (
        <div className="ms-pop" role="listbox" aria-label={label}>{list}</div>
      )}

      {/* A phone: the sheet from the bottom of the screen */}
      {open && mobile && createPortal(
        <div className="ms-backdrop" onClick={close}>
          <div className="ms-sheet" role="listbox" aria-label={label} onClick={e => e.stopPropagation()} dir="rtl">
            <span className="ms-grabber" aria-hidden="true" />
            <div className="ms-sheet-head">
              <h3>{label}</h3>
              <button type="button" className="ms-close" onClick={close} aria-label="إغلاق"><X size={18} /></button>
            </div>
            {list}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};
