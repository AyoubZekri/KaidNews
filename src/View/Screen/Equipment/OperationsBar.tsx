import React from 'react';
import { Printer } from 'lucide-react';
import { TaskSelectionBar } from '../Tasks/parts/TaskSelection';
import type { TaskSelection } from '../Tasks/parts/useTaskSelection';

/* eslint-disable @typescript-eslint/no-explicit-any -- operations come untyped from the API */

/** The bar of the operations held (the computer and the phone): edit and print one, delete one or several */
export const OperationsBar: React.FC<{
  s: TaskSelection;
  operations: any[];
  mobile: boolean;
  onEdit?: (op: any) => void;
  onPrint?: (op: any) => void;
  onDelete?: (ids: number[]) => Promise<void>;
}> = ({ s, operations, mobile, onEdit, onPrint, onDelete }) => {
  const opOf = (id: number) => operations.find(op => op.id === id);
  return (
    <TaskSelectionBar
      s={s}
      tasks={operations}
      mobile={mobile}
      of="operations"
      onEdit={onEdit && (id => onEdit(opOf(id)))}
      onDelete={onDelete}
      extra={ids => (onPrint && ids.length === 1 ? [{ key: 'print', label: 'طباعة', icon: Printer, onClick: () => onPrint(opOf(ids[0])) }] : [])}
    />
  );
};
