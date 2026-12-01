import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, MoreVertical, Eye } from 'lucide-react';
import defaultAvatar from '../../../assets/AVETER.png';
import type { UsersController } from '../UsersManagement/Users/UsersController';
import type { UserModel } from '../UsersManagement/Users/user_model';
import { MobileAppBar } from '../../Mobile/widgets/MobileAppBar';
import { MobileLoader } from '../../Mobile/widgets/MobileLoader';
import { revealMenu, menuPositionUnder } from '../../Mobile/widgets/revealMenu';
import { StateIcon } from '../../widget/StateIcon';
import '../../Mobile/MobileMembers/MobileMembers.css';

interface MobileMembersProps {
  controller: UsersController;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  /** A tap on a member's card: their details */
  onView: (member: UserModel) => void;
  onDelete: (member: UserModel) => void;
}

/** Phone version of the members page (OEO's): the search, each member as a card, a ⋮ menu, the + button */
export const MobileMembers: React.FC<MobileMembersProps> = ({ controller, canAdd, canEdit, canDelete, onView, onDelete }) => {
  const { filteredUsers, searchQuery, setSearchQuery } = controller;

  // Member whose actions menu is open; the menu sits inside that card so it scrolls with it
  const [actionMember, setActionMember] = useState<UserModel | null>(null);
  // Menu position under the ⋮ button, measured when it opens
  const [menuPos, setMenuPos] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (!actionMember) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActionMember(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actionMember]);

  const runAction = (action: (member: UserModel) => void) => {
    const member = actionMember;
    setActionMember(null);
    if (member) action(member);
  };

  return (
    <div className="mm-page">
      <MobileAppBar title="الأعضاء" />

      {/* The search stays under the app bar while the members scroll */}
      <div className="sticky-top-m stack">
        <label className="mm-search">
          <Search size={18} />
          <input type="search" placeholder="ابحث عن عضو..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </label>
      </div>

      {controller.isLoading ? (
        <MobileLoader text="جاري تحميل الأعضاء..." />
      ) : filteredUsers.length === 0 ? (
        <StateIcon />
      ) : (
        <div className="mm-list">
          {filteredUsers.map(member => (
            <article
              key={member.id}
              className="mm-card mm-card-open"
              role="button"
              tabIndex={0}
              onClick={() => onView(member)}
              onKeyDown={e => { if (e.key === 'Enter' && e.target === e.currentTarget) onView(member); }}
            >
              <div className="mm-photo">
                <img
                  src={member.photo || defaultAvatar}
                  alt={member.fullName}
                  loading="lazy"
                  onError={e => { if (e.currentTarget.src !== defaultAvatar) e.currentTarget.src = defaultAvatar; }}
                />
              </div>

              <div className="mm-info">
                <h2 className="mm-name">{member.fullName}</h2>
                <div className="mm-tags">
                  {member.position && <span className="mm-tag type">{member.position}</span>}
                  {member.status !== 'active' && <span className="mm-tag leaving">{member.status === 'suspended' ? 'موقوف' : 'غير نشط'}</span>}
                </div>
              </div>

              <button
                className={`mm-more ${actionMember?.id === member.id ? 'open' : ''}`}
                onClick={e => {
                  e.stopPropagation();
                  if (actionMember?.id !== member.id) setMenuPos(menuPositionUnder(e.currentTarget, 170)); // .mm-menu width
                  setActionMember(current => (current?.id === member.id ? null : member));
                }}
                aria-label="خيارات العضو"
                aria-haspopup="menu"
                aria-expanded={actionMember?.id === member.id}
                title="خيارات"
              >
                <MoreVertical size={20} />
              </button>

              {actionMember?.id === member.id && (
                <>
                  <div className="mm-menu-backdrop" onClick={e => { e.stopPropagation(); setActionMember(null); }} />
                  <div ref={revealMenu} className="mm-menu" style={menuPos} role="menu" aria-label="خيارات العضو" onClick={e => e.stopPropagation()}>
                    <button role="menuitem" className="mm-menu-item record" onClick={() => runAction(onView)}>
                      <Eye size={17} />
                      عرض التفاصيل
                    </button>
                    {canEdit && (
                      <button role="menuitem" className="mm-menu-item edit" onClick={() => runAction(controller.openEditDialog)}>
                        <Pencil size={17} />
                        تعديل
                      </button>
                    )}
                    {canDelete && (
                      <button role="menuitem" className="mm-menu-item delete" onClick={() => runAction(onDelete)}>
                        <Trash2 size={17} />
                        حذف
                      </button>
                    )}
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}

      {canAdd && (
        <button className="mm-fab" onClick={controller.openAddDialog} aria-label="إضافة عضو" title="إضافة عضو">
          <Plus size={22} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};
