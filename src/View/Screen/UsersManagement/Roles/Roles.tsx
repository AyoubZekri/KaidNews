import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Check, Shield, FolderPlus, FolderOpen, Layers } from 'lucide-react';
import { useRolesController } from './RolesController';
import { TaskSelectionBar } from '../../Tasks/parts/TaskSelection';
import { useTaskSelection } from '../../Tasks/parts/useTaskSelection';
import { RoleDialog } from './RoleDialog';
import { useAuth } from '../../../../core/context/AuthContext';
import { useIsMobile } from '../../../../core/functions/useIsMobile';
import { MobileRoles } from '../../../Mobile/MobileUsers/MobileRoles';
import { TopbarSearch } from '../../../widget/TopbarSearch';
import { RoleSections, SectionDialog, ROLE_DRAG_TYPE, type SectionFilter } from './RoleSections';
import './Roles.css';
// The members page's loader styles
import '../Users/Users.css';

/** The grouped view: each section's row in its own colour, the app's warm tones in turn */
const GROUP_TONES = 6;

export const Roles: React.FC = () => {
  const { permissions, isFullAccess } = useAuth();
  const hasAccess = (check: boolean) => isFullAccess || check;
  const controller = useRolesController();
  const { t } = useTranslation();
  // The section shown (on top), and the role being dragged onto one
  const [filter, setFilter] = useState<SectionFilter>('all');
  // The search by the role's name
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState<string | null>(null);
  // A section's side card a role is dragged over (the grouped view)
  const [overSide, setOverSide] = useState<string | null>(null);
  const [addingSection, setAddingSection] = useState(false);
  const sectionCan = {
    add: hasAccess(permissions.usersAndRoles.addRoles),
    edit: hasAccess(permissions.usersAndRoles.editRoles),
    delete: hasAccess(permissions.usersAndRoles.deleteRoles),
  };
  // Holding a role selects it (then a tap adds others): the bar at the bottom edits it or deletes them — as the tasks
  const select = useTaskSelection(sectionCan.edit || sectionCan.delete);

  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <MobileRoles
        c={controller}
        can={{
          add: hasAccess(permissions.usersAndRoles.addRoles),
          edit: hasAccess(permissions.usersAndRoles.editRoles),
          delete: hasAccess(permissions.usersAndRoles.deleteRoles),
        }}
        filter={filter}
        onFilter={setFilter}
      />
    );
  }

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;
  const shown = controller.roles
    .filter(r => filter === 'all' || (filter === 'none' ? !r.sectionId : r.sectionId === filter))
    .filter(r => !searching || r.name.toLowerCase().includes(q));


  /** A section's whole row takes a dragged role (its card, its roles, the space between): moved into it ('' : none) */
  const dropOn = (sectionId: string) => ({
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes(ROLE_DRAG_TYPE)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (overSide !== sectionId) setOverSide(sectionId);
    },
    onDragLeave: (e: React.DragEvent) => {
      // Leaving the row, not just passing from one of its parts to another
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverSide(o => (o === sectionId ? null : o));
    },
    onDrop: (e: React.DragEvent) => {
      const id = e.dataTransfer.getData(ROLE_DRAG_TYPE);
      setOverSide(null);
      if (id) { e.preventDefault(); controller.moveRole(id, sectionId); }
    },
  });

  /** A role's card (dragged onto a section: moved into it; held: selected; tapped: its window) */
  const roleCard = (role: (typeof controller.roles)[number]) => {
    const picked = select.picked({ id: Number(role.id) });
    return (
    <div
      key={role.id}
      className={`role-card ${dragging === role.id ? 'dragging' : ''} ${select.enabled ? 'tsk-selectable' : ''} ${picked ? 'tsk-picked' : ''}`}
      {...select.rowProps({ id: Number(role.id) }, () => { if (sectionCan.edit) controller.openEditDialog(role); })}
      // Dragged onto a section on top: moved into it
      draggable={sectionCan.edit && controller.sections.length > 0}
      onDragStart={e => { e.dataTransfer.setData(ROLE_DRAG_TYPE, role.id); e.dataTransfer.effectAllowed = 'move'; setDragging(role.id); }}
      onDragEnd={() => setDragging(null)}
    >
      <div className="role-card-header">
        <div className="role-title">
          {picked ? <span className="role-picked-mark"><Check size={16} strokeWidth={3} /></span> : <Shield size={24} className={role.accessLevel === 'full' ? 'icon-full' : 'icon-partial'} />}
          <h2>{role.name}</h2>
        </div>
      </div>

      <div className="role-card-body">
        <div className="access-level-badge">
          {role.accessLevel === 'full' ? t('roles_permissions.full_access') : t('roles_permissions.partial_access')}
        </div>

        {/* Permissions are now shown in the view dialog */}
      </div>
    </div>
    );
  };

  return (
    <div className="roles-container">
      {/* The add buttons and the sections' filter stay on top while the roles scroll */}
      <div className="roles-top">
      {/* The buttons always on the right (whatever the language) */}
      <div className="roles-header" style={{ direction: 'rtl', justifyContent: 'flex-start', gap: 10 }}>
        {hasAccess(permissions.usersAndRoles.addRoles) && (
          <button className="add-role-btn" onClick={controller.openAddDialog}>
            <Plus size={20} />
            {t('roles_permissions.add_role')}
          </button>
        )}
        {sectionCan.add && (
          <button className="add-role-btn secondary" onClick={() => setAddingSection(true)}>
            <FolderPlus size={20} />
            قسم جديد
          </button>
        )}
      </div>

      <TopbarSearch value={query} onChange={setQuery} placeholder="ابحث باسم الدور..." />

      <RoleSections
        sections={controller.sections}
        roles={controller.roles}
        value={filter}
        onChange={setFilter}
        mobile={false}
        can={sectionCan}
        onSave={controller.saveSection}
        onDelete={controller.deleteSections}
        onMove={controller.moveRole}
        hideAdd
      />
      </div>
      {addingSection && <SectionDialog section={null} onSave={name => controller.saveSection(name)} onClose={() => setAddingSection(false)} />}

      {/* All the roles: each section on the side, its roles beside it (the section as tall as its rows); then the roles
          in no section. One section chosen on top: its roles alone */}
      {controller.isLoading && controller.roles.length === 0 ? (
        // The members page's loading (the same rings and words)
        <div className="loading-container" style={{ padding: '64px 0' }}>
          <div className="premium-loader">
            <div className="loader-ring"></div>
            <div className="loader-ring"></div>
            <div className="loader-ring"></div>
            <div className="loader-dot"></div>
          </div>
          <p className="loading-text">جاري تحميل الأدوار...</p>
        </div>
      ) : searching && shown.length === 0 ? (
        <p className="roles-empty-search">لا يوجد دور بهذا الاسم.</p>
      ) : filter === 'all' && controller.sections.length > 0 && !searching ? (
        <div className="rsec-groups">
          {controller.sections.map((sec, i) => {
            const its = controller.roles.filter(r => r.sectionId === sec.id);
            return (
              <div key={sec.id} className={`rsec-group tone-${i % GROUP_TONES} ${overSide === sec.id ? 'drop' : ''}`} {...dropOn(sec.id)}>
                <aside className="rsec-side">
                  <span className="rsec-side-icon"><FolderOpen size={22} /></span>
                  <strong>{sec.name}</strong>
                  <small>{its.length} {its.length === 1 ? 'دور' : 'أدوار'}</small>
                </aside>
                <div className="roles-grid rsec-group-roles">
                  {its.length ? its.map(roleCard) : <div className="rsec-group-empty">اسحب دوراً إلى هنا</div>}
                </div>
              </div>
            );
          })}
          {/* The roles in no section, last: the same, under «بلا قسم» (a role dropped there leaves its section) */}
          {controller.roles.some(r => !r.sectionId) && (() => {
            const none = controller.roles.filter(r => !r.sectionId);
            return (
              <div className={`rsec-group none ${overSide === '' ? 'drop' : ''}`} {...dropOn('')}>
                <aside className="rsec-side none">
                  <span className="rsec-side-icon"><Layers size={22} /></span>
                  <strong>بلا قسم</strong>
                  <small>{none.length} {none.length === 1 ? 'دور' : 'أدوار'}</small>
                </aside>
                <div className="roles-grid rsec-group-roles">{none.map(roleCard)}</div>
              </div>
            );
          })()}
        </div>
      ) : (
        <div className="roles-grid">
          {shown.map(roleCard)}
        </div>
      )}

      <TaskSelectionBar
        s={select}
        tasks={shown.map(r => ({ id: Number(r.id) }))}
        mobile={false}
        of="roles"
        onEdit={sectionCan.edit ? id => { const r = controller.roles.find(x => x.id === String(id)); if (r) controller.openEditDialog(r); } : undefined}
        onDelete={sectionCan.delete ? ids => controller.deleteRoles(ids.map(String)) : undefined}
      />

      <RoleDialog
        isOpen={controller.isDialogOpen}
        onClose={controller.closeDialog}
        onSave={controller.handleSaveRole}
        roleToEdit={controller.roleToEdit}
      />

    </div>
  );
};

