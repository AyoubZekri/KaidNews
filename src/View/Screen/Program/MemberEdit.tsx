import React, { useEffect, useRef } from 'react';
import { useUsersController } from '../UsersManagement/Users/UsersController';
import { MemberForm } from '../UsersManagement/Users/MemberForm';
import '../UsersManagement/Users/Users.css';

/** A member's information (name, surname, phone, post…) edited from the grid: the members page's own form */
export const MemberEdit: React.FC<{ id: number; onClose: () => void }> = ({ id, onClose }) => {
  const controller = useUsersController();
  const opened = useRef(false);
  // As on the members page: the role is not chosen here, an edited member keeps theirs
  useEffect(() => { controller.setOmitRole(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once
  useEffect(() => {
    // Saved or closed
    if (opened.current) { if (!controller.isFormOpen) onClose(); return; }
    if (controller.isLoading) return;
    const user = controller.users.find(u => Number(u.id) === id);
    if (!user) { onClose(); return; }
    opened.current = true;
    controller.openEditDialog(user);
  }, [controller.isLoading, controller.isFormOpen]); // eslint-disable-line react-hooks/exhaustive-deps -- when the list comes, then when the form closes
  return controller.isFormOpen ? <MemberForm controller={controller} noAccount /> : null;
};
