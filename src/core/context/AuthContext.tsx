import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Applink } from '../../LinkApi';
import { getData, postData } from '../api/api';
import { forgetPushToken } from '../functions/usePushNotifications';
import { UserModel } from '../../View/Screen/UsersManagement/Users/user_model';
import { type AppPermissions, RoleModel, NO_ROLE_PERMISSIONS } from '../../View/Screen/UsersManagement/Roles/role_model';

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserModel | null;
  /** A full-access role */
  isFullAccess: boolean;
  /** The role's permissions (or the user's own), every section and action — as OEO's */
  permissions: AppPermissions;
  /** remember: false → the session ends when the browser (or the tab) is closed */
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  /** Read the signed-in user again (after editing one's own account) */
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * «تذكرني» unticked: the sign-in is kept only while the browser is open (a mark in sessionStorage, which a reload
 * keeps and closing loses). On start, no mark → signed out.
 */
const FORGET = 'kn-forget';
const SESSION = 'kn-session';
(() => {
  try {
    if (localStorage.getItem(FORGET) && !sessionStorage.getItem(SESSION)) {
      ['token', 'user', 'role', FORGET].forEach(k => localStorage.removeItem(k));
    }
  } catch { /* storage blocked: nothing kept anyway */ }
})();

/** The signed-in user's permissions: their role's (own ones come merged by the server), none without a role */
const permissionsOf = (role: unknown): AppPermissions => {
  if (!role) return NO_ROLE_PERMISSIONS;
  try { return RoleModel.fromJson(role).permissions; } catch { return NO_ROLE_PERMISSIONS; }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const read = () => {
    try {
      return { user: JSON.parse(localStorage.getItem('user') || 'null'), role: JSON.parse(localStorage.getItem('role') || 'null') };
    } catch {
      return { user: null, role: null };
    }
  };
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [userJson, setUserJson] = useState<any>(() => read().user);
  const [roleJson, setRoleJson] = useState<any>(() => read().role);

  const save = (user: any, role: any) => {
    localStorage.setItem('user', JSON.stringify(user));
    if (role) localStorage.setItem('role', JSON.stringify(role));
    else localStorage.removeItem('role');
    setUserJson(user);
    setRoleJson(role);
  };

  const clear = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    try { localStorage.removeItem(FORGET); } catch { /* storage blocked */ }
    setToken(null);
    setUserJson(null);
    setRoleJson(null);
  }, []);

  const login = async (email: string, password: string, remember = true) => {
    const res = await postData(Applink.login, { email, password });
    try {
      if (remember) localStorage.removeItem(FORGET);
      else {
        localStorage.setItem(FORGET, '1');
        sessionStorage.setItem(SESSION, '1');
      }
    } catch { /* storage blocked */ }
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    save(res.data.user, res.data.role);
  };

  const logout = async () => {
    // The Android app: this phone gets the account's notifications no more
    forgetPushToken(localStorage.getItem('token'));
    try { await postData(Applink.logout, {}); } catch { /* signed out here anyway */ }
    clear();
  };

  const refresh = useCallback(async () => {
    try {
      const res = await getData(Applink.getUser);
      save(res.data.user, res.data.role);
    } catch { /* an expired token is handled by auth:expired */ }
  }, []);

  // Fresh rights on start; an expired token signs out
  useEffect(() => {
    if (token) refresh();
  }, [token, refresh]);
  useEffect(() => {
    window.addEventListener('auth:expired', clear);
    return () => window.removeEventListener('auth:expired', clear);
  }, [clear]);

  const value: AuthContextType = {
    isAuthenticated: !!token,
    user: userJson ? UserModel.fromJson(userJson) : null,
    isFullAccess: String(roleJson?.type || '').toLowerCase() === 'full',
    permissions: permissionsOf(roleJson),
    login,
    logout,
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
