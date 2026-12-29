import { useState } from 'react';
import { emptyPermissions, type AppPermissions } from './role_model';

/** A member tapped in the role's window: their permissions are the ones shown and changed there */
export interface FocusedMember {
  id: string;
  name: string;
  own: AppPermissions | null;
  /** Their post (the member's type) */
  type?: string | null;
  /** The one using the app: they start from what they have now, and keep the right to edit the roles */
  self?: boolean;
  /** The role's other members (their post, their saved permissions): one of the same post is copied */
  peers?: { id: string; type?: string | null; own: AppPermissions | null }[];
}

/** A member's permissions as changed in the window: their own, or null (back to the role's) */
export type MemberChanges = Record<string, AppPermissions | null>;

/** One's own rights to open and edit the roles: kept, or they could not come back to change anything */
const keepRoles = (next: AppPermissions, was: AppPermissions): AppPermissions => {
  const { view, viewRoles, editRoles } = was.usersAndRoles;
  const u = next.usersAndRoles;
  return { ...next, usersAndRoles: { ...u, view: u.view || view, viewRoles: u.viewRoles || viewRoles, editRoles: u.editRoles || editRoles } };
};

const copy = (p: AppPermissions): AppPermissions => JSON.parse(JSON.stringify(p));

/**
 * The role's window, one member at a time: tapping a linked member shows their permissions in the same place as the
 * role's (their own, or the role's to start from); a change there is theirs only. Saved with the role.
 */
export const useMemberPerms = (rolePerms: AppPermissions) => {
  const [focus, setFocus] = useState<FocusedMember | null>(null);
  const [changes, setChanges] = useState<MemberChanges>({});

  const baseOf = (c: MemberChanges, m: FocusedMember) => (m.id in c ? c[m.id] ?? rolePerms : m.own ?? rolePerms);
  /** What is shown: the member's (when one is tapped) */
  const current = focus ? baseOf(changes, focus) : null;
  /** The tapped member has permissions of their own (not the role's) */
  const isOwn = focus ? (focus.id in changes ? changes[focus.id] !== null : focus.own !== null) : false;

  /** A change, for the tapped member only */
  const edit = (fn: (p: AppPermissions) => AppPermissions) => {
    if (!focus) return;
    const m = focus;
    setChanges(c => {
      const was = baseOf(c, m);
      const next = fn(copy(was));
      return { ...c, [m.id]: m.self ? keepRoles(next, was) : next };
    });
  };
  /** The tapped member back to the role's permissions */
  const resetToRole = () => { if (focus) setChanges(c => ({ ...c, [focus.id]: null })); };

  /**
   * A member tapped, the same when adding or editing a role. Their own (as saved); else those of a member of the same
   * post in the role (set here, or saved) — the same as theirs; else nothing on. Every group is shown, whatever the post.
   * That is what they get once saved.
   */
  const focusOn = (m: FocusedMember | null) => {
    setFocus(m);
    // Oneself: what they have now, changed only by a tap
    if (!m || m.self) return;
    setChanges(c => {
      if (m.id in c) return c;
      const samePost = (m.peers || []).filter(p => p.type === m.type);
      const fromPeer = samePost.map(p => (p.id in c ? c[p.id] : p.own)).find(Boolean) || null;
      // Their own (saved): nothing to change
      if (m.own) return c;
      const kept = fromPeer ? JSON.parse(JSON.stringify(fromPeer)) as AppPermissions : JSON.parse(JSON.stringify(emptyPermissions)) as AppPermissions;
      return { ...c, [m.id]: kept };
    });
  };

  return { focus, setFocus: focusOn, current, isOwn, edit, resetToRole, changes, reset: () => { setFocus(null); setChanges({}); } };
};
