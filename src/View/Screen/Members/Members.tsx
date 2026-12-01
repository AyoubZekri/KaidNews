import React, { useEffect, useState } from 'react';
import { Eye, Plus, Edit2, Trash2 } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import { useUsersController } from '../UsersManagement/Users/UsersController';
import type { UserModel } from '../UsersManagement/Users/user_model';
import { MemberForm } from '../UsersManagement/Users/MemberForm';
import { MemberDetails } from './MemberDetails';
import { MobileMembers } from './MobileMembers';
import { useAuth } from '../../../core/context/AuthContext';
import { useIsMobile } from '../../../core/functions/useIsMobile';
import { confirmDelete } from '../../shared/confirmDelete';
import { ActionsMenu } from '../../widget/ActionsMenu';
import { Pagination } from '../../widget/Pagination';
import { ItemsPerPageSelector } from '../../widget/ItemsPerPageSelector';
import { TopbarSearch } from '../../widget/TopbarSearch';
import { StateIcon } from '../../widget/StateIcon';
import '../UsersManagement/Users/Users.css';

/**
 * The members page — OEO's (its table on a computer, its cards on a phone, the details window, the same form), without
 * the evaluations, the clearance and departure, the tracking record and the teams' categories.
 * The members are the users (one table): their role is chosen in «إدارة المستخدمين».
 */
export const Members: React.FC = () => {
  const { permissions, isFullAccess } = useAuth();
  const hasAccess = (check: boolean) => isFullAccess || check;
  const canAdd = hasAccess(permissions.members.add);
  const canEdit = hasAccess(permissions.members.edit);
  const canDelete = hasAccess(permissions.members.delete);
  const controller = useUsersController();
  const isMobile = useIsMobile();
  const { filteredUsers, isLoading, searchQuery, setSearchQuery } = controller;

  // The role is not chosen here (as OEO's members page): an edited member keeps theirs
  useEffect(() => { controller.setOmitRole(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // No account here: the login of an added member is not shown (it is in «إدارة المستخدمين»)
  useEffect(() => { if (controller.createdAccount) controller.setCreatedAccount(null); }, [controller.createdAccount]); // eslint-disable-line react-hooks/exhaustive-deps

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // The member whose details are open (a tap on their row or card)
  const [viewing, setViewing] = useState<UserModel | null>(null);
  // ?member=ID (a birthday task's link, as OEO's): that member's details once the list is there
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('member');
    if (!asked || !controller.users.length) return;
    const member = controller.users.find(u => u.id === asked);
    if (member) setViewing(member);
    window.history.replaceState(window.history.state, '', window.location.pathname);
  }, [controller.users]);

  const paginated = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (member: UserModel) => {
    if (await confirmDelete('حذف العضو؟', member.fullName)) controller.deleteUser(member);
  };

  const getStatusBadge = (status: string) => {
    if (status === 'active') return <span className="badge-green">نشط</span>;
    if (status === 'suspended') return <span className="badge-red">موقوف</span>;
    return <span className="badge-red">غير نشط</span>;
  };

  return (
    <div className="members-container">
      {isMobile ? (
        <MobileMembers
          controller={controller}
          canAdd={canAdd}
          canEdit={canEdit}
          canDelete={canDelete}
          onView={setViewing}
          onDelete={handleDelete}
        />
      ) : (
        <>
          {/* The search (in the top bar) and the button stay on top while the members scroll */}
          <div className="members-header sticky-top">
            {/* The button always on the right (whatever the language), as «إدارة المستخدمين» */}
            <div className="members-actions" style={{ direction: 'rtl', justifyContent: 'flex-start' }}>
              <TopbarSearch value={searchQuery} onChange={v => { setSearchQuery(v); setCurrentPage(1); }} placeholder="ابحث بالاسم أو المنصب..." />
              {canAdd && (
                <button className="btn-primary" onClick={controller.openAddDialog}>
                  <Plus size={18} />
                  إضافة عضو
                </button>
              )}
            </div>
          </div>

          <div className="table-pagination-wrapper">
            <ItemsPerPageSelector itemsPerPage={itemsPerPage} onItemsPerPageChange={setItemsPerPage} onPageChange={setCurrentPage} />
            <div className="members-table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>الصورة</th>
                    <th>الاسم واللقب</th>
                    <th>المنصب</th>
                    <th>رقم الهاتف</th>
                    <th>الحالة</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '48px 0' }}>
                        <div className="loading-container">
                          <div className="premium-loader">
                            <div className="loader-ring"></div>
                            <div className="loader-ring"></div>
                            <div className="loader-ring"></div>
                            <div className="loader-dot"></div>
                          </div>
                          <p className="loading-text">جاري تحميل الأعضاء...</p>
                        </div>
                      </td>
                    </tr>
                  ) : paginated.map(member => (
                    <tr
                      key={member.id}
                      className="member-row member-row-open"
                      tabIndex={0}
                      onClick={() => setViewing(member)}
                      onKeyDown={e => { if (e.key === 'Enter') setViewing(member); }}
                    >
                      <td data-label="الصورة" className="avatar-cell">
                        {/* The member's photo, or the default one */}
                        <img
                          src={member.photo || defaultAvatar}
                          alt={member.first_name}
                          className="member-avatar"
                          onError={e => { if (e.currentTarget.src !== defaultAvatar) e.currentTarget.src = defaultAvatar; }}
                        />
                      </td>
                      <td data-label="الاسم واللقب" className="member-name-cell">{member.fullName}</td>
                      <td data-label="المنصب">{member.position || '-'}</td>
                      <td data-label="رقم الهاتف"><span dir="ltr">{member.phone || '-'}</span></td>
                      <td data-label="الحالة">{getStatusBadge(member.status)}</td>
                      <td data-label="إجراءات" className="actions-cell" onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()}>
                        <ActionsMenu
                          label="إجراءات العضو"
                          items={[
                            { key: 'view', label: 'عرض التفاصيل', icon: Eye, color: '#3b82f6', onClick: () => setViewing(member) },
                            ...(canEdit ? [{ key: 'edit', label: 'تعديل', icon: Edit2, color: '#3b82f6', onClick: () => controller.openEditDialog(member) }] : []),
                            ...(canDelete ? [{ key: 'delete', label: 'حذف', icon: Trash2, danger: true, onClick: () => handleDelete(member) }] : []),
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                  {!isLoading && filteredUsers.length === 0 && (
                    <tr><td colSpan={6}><StateIcon /></td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination
              totalItems={filteredUsers.length}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          </div>
        </>
      )}

      {/* Add / edit a member: the same form everywhere — a window on the computer, a page on phones */}
      {controller.isFormOpen && <MemberForm controller={controller} hideRole noAccount />}

      {/* A member's details: a window on the computer, a page on phones */}
      {viewing && (
        <MemberDetails
          member={viewing}
          mobile={isMobile}
          onEdit={canEdit ? () => { const m = viewing; setViewing(null); controller.openEditDialog(m); } : undefined}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
};
