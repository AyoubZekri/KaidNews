/* eslint-disable @typescript-eslint/no-explicit-any -- operations come untyped from the API */

import { giverName, isExternal } from './receiver';

export type EquipmentPrintType = 'handover' | 'return';

/** Data of the handover / return receipt of one operation, shared by the desktop and phone print dialogs */
export const buildEquipmentReceipt = (operation: any, members: any[], printType: EquipmentPrintType) => {
  const member = operation.member || members.find(m => String(m.id) === String(operation.member_id)) || null;
  const external = isExternal(operation);
  const memberName = external ? operation.external_name : member ? `${member.first_name ?? ''} ${member.last_name ?? ''}`.trim() : '';
  const position = member?.position || '';

  const movements: any[] = operation.movements || [];
  const items = (printType === 'handover' ? movements : movements.filter(mov => mov.return_date)).map(mov => ({
    name: mov.equipment?.name || '',
    quantity: mov.quantity,
    conditionHandover: mov.delivery_condition || '',
    returnDate: mov.return_date ? new Date(mov.return_date).toLocaleDateString('en-GB') : '',
    conditionReturn: mov.return_condition || '',
  }));

  return {
    recordNumber: String(operation.id),
    memberName,
    external,
    position,
    dueBack: external && operation.due_back ? new Date(operation.due_back).toLocaleDateString('en-GB') : '',
    giver: giverName(operation),
    handoverDate: operation.operation_date ? new Date(operation.operation_date).toLocaleDateString('en-GB') : '',
    items,
    printType,
  };
};
/* eslint-enable @typescript-eslint/no-explicit-any */
