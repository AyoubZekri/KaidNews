import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, X } from 'lucide-react';
import { MemberEdit } from './MemberEdit';
import type { Member } from './program_model';
import type { MembersControl } from './useMembersOrder';

/** A member chosen by a long press: their information edited, or up / down, one place among those shown */
export const MemberBar: React.FC<{ c: MembersControl & { refresh: () => Promise<void> }; members: Member[]; mobile: boolean }> = ({ c, members, mobile }) => {
  // The member whose information is being edited
  const [editing, setEditing] = useState<number | null>(null);
  const picked = c.pickedMember;
  const place = members.findIndex(x => x.id === picked);
  const moveBy = (step: -1 | 1) => {
    const to = members[place + step];
    if (picked === null || !to) return;
    c.moveMember(picked, to.id, step > 0);
    // Kept in sight as it goes
    window.setTimeout(() => document.querySelector(`[data-member="${picked}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
  };
  return (
    <>
      {place >= 0 && c.canPick && (
        <div className={`pg-select-bar ${mobile ? 'phone' : ''}`} role="toolbar" aria-label={`العضو المحدد: ${members[place].name}`}>
          <button type="button" className="pg-select-close" onClick={() => c.pickMember(null)} aria-label="إلغاء التحديد"><X size={18} /></button>
          {c.canEditMember && (
            <button type="button" className="pg-select-edit" onClick={() => { setEditing(members[place].id); c.pickMember(null); }} aria-label="تعديل العضو" title="تعديل العضو">
              <Pencil size={18} />
            </button>
          )}
          {c.canOrder && <span className="pg-order-btns">
            <button type="button" onClick={() => moveBy(-1)} disabled={place === 0} aria-label="طلوع" title="طلوع"><ArrowUp size={19} /></button>
            <button type="button" onClick={() => moveBy(1)} disabled={place === members.length - 1} aria-label="هبوط" title="هبوط"><ArrowDown size={19} /></button>
          </span>}
        </div>
      )}
      {editing !== null && <MemberEdit key={editing} id={editing} onClose={() => { setEditing(null); c.refresh(); }} />}
    </>
  );
};
