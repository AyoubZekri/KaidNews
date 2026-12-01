import React, { useEffect, useRef } from 'react';
import { useUsersController } from '../Users/UsersController';
import { MemberForm } from '../Users/MemberForm';
import { CreatedAccount } from '../Users/CreatedAccount';
import './AddMemberWindow.css';

/**
 * «إضافة» from the role's window (or, with userId, «تعديل» of one of its members: the same form, filled) — OEO's:
 * the member's form with the account's email and password. The new account comes ticked, so it takes this role when
 * the role is saved (its role is the role's window's: not chosen in the form).
 * A window on a computer, a full page on a phone, above the role's window; closes once saved or cancelled.
 */
export const AddMemberWindow: React.FC<{ onClose: () => void; userId?: string }> = ({ onClose, userId }) => {
  const c = useUsersController();
  const opened = useRef(false);
  const started = useRef(false);

  // Adding: at once. Editing: once the users are loaded, this one's form
  useEffect(() => {
    if (started.current) return;
    c.setOmitRole(true);
    if (!userId) { started.current = true; c.openAddDialog(); return; }
    const user = c.users.find(u => u.id === userId);
    if (user) { started.current = true; c.openEditDialog(user); }
  }, [c.users, userId]); // eslint-disable-line react-hooks/exhaustive-deps -- once, when ready

  // Closed once the form is (after adding: once its login is handed over)
  useEffect(() => {
    if (c.isFormOpen) opened.current = true;
    else if (opened.current && !c.createdAccount) onClose();
  }, [c.isFormOpen, c.createdAccount, onClose]);

  if (c.createdAccount) return <CreatedAccount account={c.createdAccount} onClose={() => c.setCreatedAccount(null)} />;
  if (!c.isFormOpen) return null;
  // Out of the role's form (a form in a form, through the portal): its own submit stays its own
  return (
    <div onSubmit={e => e.stopPropagation()}>
      <MemberForm controller={c} hideRole />
    </div>
  );
};
