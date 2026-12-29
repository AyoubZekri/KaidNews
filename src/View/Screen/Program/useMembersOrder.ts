import { useRef, useState, type RefObject } from 'react';
import client from '../../../core/api/client';
import type { Member } from './program_model';

/** The members in this order (the ones not in it stay last) */
export const inOrder = (members: Member[], ids: number[] | null) => {
  if (!ids) return members;
  const place = (m: Member) => { const i = ids.indexOf(m.id); return i === -1 ? ids.length : i; };
  return [...members].sort((a, b) => place(a) - place(b));
};

/** What a grid («الشبكة البرامجية», «التغطيات») does with its members: held, edited, moved up or down */
export interface MembersControl {
  canOrder: boolean;
  canEditMember: boolean;
  canPick: boolean;
  pickedMember: number | null;
  pickMember: (id: number | null) => void;
  moveMember: (id: number, target: number, after: boolean) => void;
}

/**
 * The members' order, the same for everyone and for both grids. `orderRef`: the new one while it is being saved (a
 * reload meanwhile keeps it); `show`: the grid's members in this order, at once.
 */
export const useMembersOrder = ({ members, orderRef, show, refresh, onError }: {
  members: Member[];
  orderRef: RefObject<number[] | null>;
  show: (ids: number[]) => void;
  refresh: () => Promise<void>;
  onError: (e: unknown) => void;
}) => {
  /** A member chosen by a long press, to edit them or move them up or down */
  const [pickedMember, setPickedMember] = useState<number | null>(null);
  const saving = useRef(false);

  /** A member put before or after another one: shown at once */
  const moveMember = async (id: number, target: number, after: boolean) => {
    const ids = (orderRef.current || members.map(m => m.id)).filter(x => x !== id);
    const at = ids.indexOf(target);
    if (id === target || at === -1) return;
    ids.splice(at + (after ? 1 : 0), 0, id);
    orderRef.current = ids;
    show(ids);
    // One save at a time: the last order asked is the last one saved
    if (saving.current) return;
    saving.current = true;
    try {
      let sent: number[] | null = null;
      while (orderRef.current && orderRef.current !== sent) {
        sent = orderRef.current;
        await client.post('/program/members/order', { ids: sent });
      }
      orderRef.current = null;
    } catch (e) {
      orderRef.current = null;
      onError(e);
      await refresh();
    } finally {
      saving.current = false;
    }
  };

  return { pickedMember, setPickedMember, moveMember };
};
