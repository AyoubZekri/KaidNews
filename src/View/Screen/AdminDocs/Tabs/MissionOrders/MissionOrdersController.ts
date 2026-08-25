import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface Employee {
  id: string;
  name: string;
  role: string;
}

export interface MissionOrder {
  id: string;
  employeeName: string;
  role: string;
  destination: string;
  purpose: string;
  departureDate: string;
  returnDate: string;
  transportMeans: string;
  registrationNumber: string;
  address: string;
  companions: string[];
  documentType?: 'mission_order' | 'mission_assignment';
}

export const mockEmployees: Employee[] = [
  { id: '1', name: 'أحمد محمود', role: 'مدير تنفيذي' },
  { id: '2', name: 'سارة خالد', role: 'صحفية' },
  { id: '3', name: 'محمد علي', role: 'مراسل' },
];

export const useMissionOrdersController = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<MissionOrder[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [orderToPrint, setOrderToPrint] = useState<MissionOrder | null>(null);

  // Form State
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('');
  const [destination, setDestination] = useState('');
  const [purpose, setPurpose] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [transportMeans, setTransportMeans] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [address, setAddress] = useState('');
  const [companions, setCompanions] = useState<string[]>([]);
  const [documentType, setDocumentType] = useState<'mission_order' | 'mission_assignment'>('mission_order');
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

  const handleEmployeeSelect = (val: string) => {
    setSelectedEmpId(val);
    if (val) {
      const emp = mockEmployees.find(emp => emp.id === val);
      if (emp) {
        setEmpName(emp.name);
        setEmpRole(emp.role);
      }
    } else {
      setEmpName('');
      setEmpRole('');
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName || !empRole || !destination || !purpose || !departureDate || !returnDate || !transportMeans) {
      alert(t('admin_docs.fill_required'));
      return;
    }

    const orderData: MissionOrder = {
      id: editingOrderId || Math.random().toString(),
      employeeName: empName,
      role: empRole,
      destination,
      purpose,
      departureDate,
      returnDate,
      transportMeans,
      registrationNumber,
      address,
      companions,
      documentType,
    };

    if (editingOrderId) {
      setOrders(orders.map(o => o.id === editingOrderId ? orderData : o));
    } else {
      setOrders([orderData, ...orders]);
    }

    setIsAddOpen(false);
    setEditingOrderId(null);

    // Reset Form
    setIsManualEntry(false);
    setSelectedEmpId('');
    setEmpName('');
    setEmpRole('');
    setDestination('');
    setPurpose('');
    setDepartureDate('');
    setReturnDate('');
    setTransportMeans('');
    setRegistrationNumber('');
    setAddress('');
    setCompanions([]);
    setDocumentType('mission_order');
  };

  const toggleManualEntry = (manual: boolean) => {
    setIsManualEntry(manual);
    setSelectedEmpId('');
    setEmpName('');
    setEmpRole('');
  };

  const handlePrint = (order: MissionOrder) => {
    setOrderToPrint(order);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const openEdit = (order: MissionOrder) => {
    setEditingOrderId(order.id);
    const matchedEmp = mockEmployees.find(emp => emp.name === order.employeeName);
    if (matchedEmp) {
      setIsManualEntry(false);
      setSelectedEmpId(matchedEmp.id);
    } else {
      setIsManualEntry(true);
      setSelectedEmpId('');
    }
    setEmpName(order.employeeName);
    setEmpRole(order.role);
    setDestination(order.destination);
    setPurpose(order.purpose);
    setDepartureDate(order.departureDate);
    setReturnDate(order.returnDate);
    setTransportMeans(order.transportMeans);
    setRegistrationNumber(order.registrationNumber);
    setAddress(order.address);
    setCompanions(order.companions || []);
    setDocumentType(order.documentType || 'mission_order');
    setIsAddOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('admin_docs.confirm_delete', 'هل أنت متأكد من حذف هذا التكليف؟'))) {
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  const closeForm = () => {
    setIsAddOpen(false);
    setEditingOrderId(null);
    setIsManualEntry(false);
    setSelectedEmpId('');
    setEmpName('');
    setEmpRole('');
    setDestination('');
    setPurpose('');
    setDepartureDate('');
    setReturnDate('');
    setTransportMeans('');
    setRegistrationNumber('');
    setAddress('');
    setCompanions([]);
    setDocumentType('mission_order');
  };

  return {
    t,
    orders,
    isAddOpen,
    setIsAddOpen,
    orderToPrint,
    setOrderToPrint,
    isManualEntry,
    toggleManualEntry,
    selectedEmpId,
    handleEmployeeSelect,
    empName,
    setEmpName,
    empRole,
    setEmpRole,
    destination,
    setDestination,
    purpose,
    setPurpose,
    departureDate,
    setDepartureDate,
    returnDate,
    setReturnDate,
    transportMeans,
    setTransportMeans,
    registrationNumber,
    setRegistrationNumber,
    address,
    setAddress,
    companions,
    setCompanions,
    documentType,
    setDocumentType,
    handleAddSubmit,
    handlePrint,
    openEdit,
    handleDelete,
    closeForm,
    editingOrderId,
    mockEmployees
  };
};
