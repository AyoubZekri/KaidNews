/* eslint-disable @typescript-eslint/no-explicit-any -- operations come untyped from the API (OEO's shapes) */
import { useCallback, useEffect, useState } from 'react';
import { PARAMS_EVENT } from '../../../core/functions/router';
import client from '../../../core/api/client';
import { failEquipment } from './equipmentApi';

export interface OperationItem {
  id: string; // temp id for UI
  equipment_id: string;
  quantity: string;
  condition: string;
}

/** Who receives: a member (his id) or, outside, a name and the day it comes back */
export interface Receiver { memberId: string; externalName: string; dueBack: string }

const receiverOf = (r: Receiver) => ({ member_id: r.externalName ? null : r.memberId, external_name: r.externalName || null, due_back: r.externalName ? r.dueBack : null });
const itemsOf = (items: OperationItem[]) => items.map(i => ({ equipment_id: i.equipment_id, quantity: Number(i.quantity), condition: i.condition }));

/**
 * «عمليات العتاد» (OEO's page): the operations (equipment handed to a member), the equipment and the members for its
 * form; hand, edit, delete, return an item and take a return back. Each answers true when it was saved.
 */
export const useEquipmentOperationController = () => {
  const [operations, setOperations] = useState<any[]>([]);
  const [equipments, setEquipments] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // The operation whose details are open: a tap on it, or its alert (?operation=ID, read once then taken off)
  const [openedId, setOpened] = useState<string | null>(null);
  const setOpenedId = (id: string | number | null) => setOpened(id === null ? null : String(id));
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get('operation');
      if (!id) return;
      params.delete('operation');
      const rest = params.toString();
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${rest ? `?${rest}` : ''}`);
      setOpened(id);
    };
    read();
    window.addEventListener(PARAMS_EVENT, read);
    return () => window.removeEventListener(PARAMS_EVENT, read);
  }, []);

  const fetchInitialData = useCallback(async () => {
    try {
      const [ops, eqs] = await Promise.all([client.get('/equipment-operations'), client.get('/equipments')]);
      setOperations(ops.data?.data ?? []);
      setMembers(ops.data?.members ?? []);
      setEquipments(Array.isArray(eqs.data) ? eqs.data : []);
    } catch (e) {
      failEquipment(e, 'تعذر تحميل العمليات');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first load
    void fetchInitialData();
  }, [fetchInitialData]);

  const send = async (url: string, payload: Record<string, unknown>, fallback: string) => {
    try {
      await client.post(url, payload);
      await fetchInitialData();
      return true;
    } catch (e) {
      failEquipment(e, fallback);
      return false;
    }
  };

  const createOperation = (to: Receiver, operationDate: string, items: OperationItem[]) =>
    send('/equipment-operations/create', { ...receiverOf(to), operation_date: operationDate, items: itemsOf(items) }, 'تعذر تسجيل العملية');

  const updateOperation = (id: number | string, to: Receiver, operationDate: string, items: OperationItem[]) =>
    send('/equipment-operations/update', { id, ...receiverOf(to), operation_date: operationDate, items: itemsOf(items) }, 'تعذر تعديل العملية');

  const deleteOperations = async (ids: number[]) => {
    try {
      for (const id of ids) await client.post('/equipment-operations/delete', { id });
    } catch (e) {
      failEquipment(e, 'تعذر حذف العملية');
    }
    await fetchInitialData();
  };

  const returnEquipment = (movementId: string, returnDate: string, returnCondition: string) =>
    send('/equipment-operations/return', { movement_id: movementId, return_date: returnDate, return_condition: returnCondition }, 'تعذر إرجاع العتاد');

  const undoReturnEquipment = (movementId: string) =>
    send('/equipment-operations/undo-return', { movement_id: movementId }, 'تعذر التراجع عن الإرجاع');

  return {
    operations,
    equipments,
    members,
    isLoading,
    openedId,
    setOpenedId,
    createOperation,
    updateOperation,
    deleteOperations,
    returnEquipment,
    undoReturnEquipment,
  };
};
