import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface ExitPermit {
  id: string;
  employeeName: string;
  role: string;
  date: string;
  exitTime: string;
  returnTime: string;
  reason: string;
}

// Temporary mock employees
const mockEmployees = [
  { id: '1', name: 'أحمد بن علي', role: 'صحفي' },
  { id: '2', name: 'محمد صالح', role: 'مراسل' },
  { id: '3', name: 'سارة خالد', role: 'محررة' },
  { id: '4', name: 'بن سالم بريك', role: 'المكلف بالعتاد و الاستديو' }
];

export const useExitPermitsController = () => {
  const { t } = useTranslation();
  const [permits, setPermits] = useState<ExitPermit[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [permitToPrint, setPermitToPrint] = useState<ExitPermit | null>(null);

  // Form State
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [exitTime, setExitTime] = useState('');
  const [returnTime, setReturnTime] = useState('');
  const [reason, setReason] = useState('');
  const [editingPermitId, setEditingPermitId] = useState<string | null>(null);

  const handleEmployeeSelect = (val: string) => {
    setSelectedEmpId(val);
    const emp = mockEmployees.find(m => m.id === val);
    if (emp) {
      setEmpName(emp.name);
      setEmpRole(emp.role);
    } else {
      setEmpName('');
      setEmpRole('');
    }
  };

  const toggleManualEntry = (manual: boolean) => {
    setIsManualEntry(manual);
    setSelectedEmpId('');
    setEmpName('');
    setEmpRole('');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName || !empRole || !date || !exitTime || !returnTime || !reason) {
      alert(t('admin_docs.fill_required'));
      return;
    }

    const newPermit: ExitPermit = {
      id: editingPermitId || Math.random().toString(),
      employeeName: empName,
      role: empRole,
      date,
      exitTime,
      returnTime,
      reason,
    };

    if (editingPermitId) {
      setPermits(permits.map(p => p.id === editingPermitId ? newPermit : p));
    } else {
      setPermits([newPermit, ...permits]);
    }
    
    setIsAddOpen(false);
    setEditingPermitId(null);

    // Reset Form
    setIsManualEntry(false);
    setSelectedEmpId('');
    setEmpName('');
    setEmpRole('');
    setExitTime('');
    setReturnTime('');
    setReason('');
  };

  const handlePrint = (permit: ExitPermit) => {
    setPermitToPrint(permit);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const openEdit = (permit: ExitPermit) => {
    setEditingPermitId(permit.id);
    const matchedEmp = mockEmployees.find(emp => emp.name === permit.employeeName);
    if (matchedEmp) {
      setIsManualEntry(false);
      setSelectedEmpId(matchedEmp.id);
    } else {
      setIsManualEntry(true);
      setSelectedEmpId('');
    }
    setEmpName(permit.employeeName);
    setEmpRole(permit.role);
    setDate(permit.date);
    setExitTime(permit.exitTime);
    setReturnTime(permit.returnTime);
    setReason(permit.reason);
    setIsAddOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('admin_docs.confirm_delete', 'هل أنت متأكد من الحذف؟'))) {
      setPermits(permits.filter(p => p.id !== id));
    }
  };

  const closeForm = () => {
    setIsAddOpen(false);
    setEditingPermitId(null);
    setIsManualEntry(false);
    setSelectedEmpId('');
    setEmpName('');
    setEmpRole('');
    setExitTime('');
    setReturnTime('');
    setReason('');
  };

  return {
    t,
    permits,
    isAddOpen,
    setIsAddOpen,
    permitToPrint,
    setPermitToPrint,
    isManualEntry,
    toggleManualEntry,
    selectedEmpId,
    handleEmployeeSelect,
    empName,
    setEmpName,
    empRole,
    setEmpRole,
    date,
    setDate,
    exitTime,
    setExitTime,
    returnTime,
    setReturnTime,
    reason,
    setReason,
    handleAddSubmit,
    handlePrint,
    openEdit,
    handleDelete,
    closeForm,
    editingPermitId,
    mockEmployees
  };
};
