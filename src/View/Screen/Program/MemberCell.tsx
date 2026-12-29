import React from 'react';
import defaultAvatar from '../../../assets/AVETER.png';
import { fileUrl } from '../../../LinkApi';
import type { Member } from './program_model';
import type { MembersControl } from './useMembersOrder';
import { useLongPress } from './useLongPress';

/** A member down the computer's grid: held to be edited or moved with the arrows, or drawn to another place (useMemberDrag) */
export const MemberCell: React.FC<{ c: MembersControl; m: Member; top: number; count: number; onHold: (id: number) => void }> = ({ c, m, top, count, onHold }) => {
  const press = useLongPress();
  return (
    <div
      className={`pg-member ${c.canPick ? 'pickable' : ''} ${c.canOrder ? 'movable' : ''} ${c.pickedMember === m.id ? 'picked' : ''}`}
      style={{ gridRow: `${top} / span ${count}`, gridColumn: 1 }}
      data-member={m.id}
      {...(c.canPick ? {
        ...press.bind(() => { c.pickMember(m.id); onHold(m.id); }),
        // Another one chosen: a click takes it instead
        onClick: () => { if (!press.consumed() && c.pickedMember !== null) c.pickMember(c.pickedMember === m.id ? null : m.id); },
      } : {})}
    >
      <img draggable={false} src={m.photo ? fileUrl(m.photo) : defaultAvatar} alt="" onError={e => { e.currentTarget.src = defaultAvatar; }} />
      <span><strong>{m.name}</strong>{m.position && <small>{m.position}</small>}</span>
    </div>
  );
};
