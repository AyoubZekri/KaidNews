import { useCallback, useEffect, useState } from 'react';
import client from '../../../core/api/client';
import { EquipmentModel } from './equipment_model';
import { confirmDelete } from '../../shared/confirmDelete';
import { failEquipment } from './equipmentApi';

/** «العتاد» (OEO's page): the list, the add / edit window, delete */
export const useEquipmentController = () => {
  const [equipments, setEquipments] = useState<EquipmentModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEquipmentDialogOpen, setIsEquipmentDialogOpen] = useState(false);
  const [equipmentToEdit, setEquipmentToEdit] = useState<EquipmentModel | null>(null);

  const fetchEquipments = useCallback(async () => {
    try {
      const { data } = await client.get('/equipments');
      setEquipments((Array.isArray(data) ? data : data?.data ?? []).map(EquipmentModel.fromJson));
    } catch (e) {
      failEquipment(e, 'تعذر تحميل العتاد');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the page's first load
    void fetchEquipments();
  }, [fetchEquipments]);

  const openAddDialog = () => { setEquipmentToEdit(null); setIsEquipmentDialogOpen(true); };
  const openEditDialog = (equipment: EquipmentModel) => { setEquipmentToEdit(equipment); setIsEquipmentDialogOpen(true); };
  const closeDialog = () => { setIsEquipmentDialogOpen(false); setEquipmentToEdit(null); };

  /** Its name, total and picture; a new one all in store (an edited one keeps what is lent out: the server counts it) */
  const handleSaveEquipment = async ({ data, imageFile }: { data: { name: string; totalQuantity: number; availableQuantity?: number }; imageFile: File | null }) => {
    const form = new FormData();
    if (equipmentToEdit) form.append('id', equipmentToEdit.id);
    form.append('name', data.name);
    form.append('total_quantity', String(data.totalQuantity));
    if (!equipmentToEdit) form.append('available_quantity', String(data.availableQuantity ?? data.totalQuantity));
    if (imageFile) form.append('image', imageFile);
    try {
      // multipart: the client's default (JSON) would drop the picture
      await client.post(equipmentToEdit ? '/equipments/update' : '/equipments/create', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      closeDialog();
      await fetchEquipments();
    } catch (e) {
      failEquipment(e, equipmentToEdit ? 'تعذر تعديل العتاد' : 'تعذرت إضافة العتاد');
    }
  };

  const handleDeleteEquipment = async (id: string) => {
    const name = equipments.find(e => e.id === id)?.name;
    if (!(await confirmDelete('حذف العتاد؟', name))) return;
    try {
      await client.post('/equipments/delete', { id });
      await fetchEquipments();
    } catch (e) {
      failEquipment(e, 'تعذر حذف العتاد');
    }
  };

  return {
    equipments,
    isEquipmentDialogOpen,
    equipmentToEdit,
    isLoading,
    openAddDialog,
    openEditDialog,
    closeDialog,
    handleSaveEquipment,
    handleDeleteEquipment,
  };
};
