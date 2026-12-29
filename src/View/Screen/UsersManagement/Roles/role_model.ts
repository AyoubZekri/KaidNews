import { VISIBLE_MODULES } from '../../../../core/constant/visiblePages';

/**
 * KaidNews's permissions — OEO's model (same functions and shapes), with KaidNews's sections:
 * each section has "view" (opening the page, its switch) and its actions.
 */
export type ModulePermissions = { view: boolean } & Record<string, boolean>;

export type PermissionModule =
  | 'tasks' | 'appointments' | 'program'
  | 'dailyTasks'
  | 'members' | 'hr'
  | 'advertisersContracts' | 'ads'
  | 'missionOrders' | 'exitPermits' | 'correspondences' | 'certificates' | 'certificateTemplates' | 'visits'
  | 'meetings' | 'decisions' | 'damageReports'
  | 'agenda'
  | 'reception'
  | 'passwords'
  | 'bag'
  | 'honors'
  | 'feedback'
  | 'absences'
  | 'coverages'
  | 'equipment' | 'equipmentOperations'
  | 'dashboard' | 'payments' | 'funds' | 'debts' | 'reports' | 'transportCoffee'
  | 'usersAndRoles';

export type AppPermissions = Record<PermissionModule, ModulePermissions>;

/**
 * Every section of the app and its actions ("view" = opening the page is always first and implied).
 * Single source for the role editors, the role views and the defaults below.
 */
export const MODULE_ACTIONS: Record<PermissionModule, string[]> = {
  // OEO's home page (the tasks given to the members) and its appointments
  tasks: ['add', 'voice', 'edit', 'changeStatus', 'chat', 'delete'],
  appointments: ['viewUpcoming', 'add', 'edit', 'toggle', 'delete'],
  // «الشبكة البرامجية»: view = the whole team's grid (without it, one's own day)
  program: ['add', 'edit', 'delete', 'slots', 'templates'],
  dailyTasks: ['add', 'edit', 'delete', 'changeStatus', 'addDetails', 'editDetails'],
  members: ['add', 'edit', 'delete'],
  hr: ['add', 'edit', 'delete'],
  advertisersContracts: ['add', 'edit', 'delete'],
  // «الإشهارات»: view = the page (audiovisual and newspaper ones); add, edit, pay (a payment on one), delete
  ads: ['add', 'edit', 'pay', 'delete'],
  // «الحقيبة الرقمية»: view = its documents, links and notes; add, edit, delete
  bag: ['add', 'edit', 'delete'],
  // «سجلّ الوفاء والتحفيز»: view = the register; add, edit, delete
  honors: ['add', 'edit', 'delete'],
  missionOrders: ['add', 'edit', 'delete', 'print'],
  exitPermits: ['add', 'edit', 'delete', 'print'],
  correspondences: ['add', 'changeStatus', 'delete'],
  certificates: ['add', 'delete', 'print'],
  certificateTemplates: ['add', 'edit', 'delete'],
  visits: ['add', 'edit', 'delete'],
  // «الاجتماعات»: everyone sees the ones they are in; view = all of them, add, edit, delete
  meetings: ['add', 'edit', 'delete'],
  decisions: ['add', 'edit', 'delete', 'progress'],
  damageReports: ['add', 'edit', 'delete', 'print'],
  agenda: ['add', 'edit', 'delete'],
  // «الاستقبال»: view = the desk's page (today's visitors); register = writing a visitor and telling the member
  reception: ['register'],
  // «كلمات المرور»: view = seeing them (and showing, copying one); add, edit, delete
  passwords: ['add', 'edit', 'delete'],
  // «تقويم التغطيات»: view = the calendar; add, edit, delete; evaluate = «تمّت التغطية» and the note
  coverages: ['add', 'edit', 'delete', 'evaluate'],
  // «العتاد» (OEO's): view = the equipment page; «عمليات العتاد»: view = the operations, handover, return, print
  equipment: ['add', 'edit', 'delete'],
  equipmentOperations: ['handover', 'return', 'edit', 'delete', 'print'],
  // «المالية» (OEO's): the payments and expenses, the funds (and their deposits / withdrawals), the debts (and their
  // repayments), the reports (the members', the expenses', the funds')
  // «المالية» itself (OEO's finance page): each of its blocks
  dashboard: ['viewExpenses', 'viewFlows', 'viewDebts', 'viewOperations'],
  payments: ['add', 'edit', 'delete', 'print'],
  funds: ['add', 'edit', 'delete', 'addTransaction'],
  debts: ['add', 'edit', 'delete', 'repay'],
  reports: ['viewIndividuals', 'viewTeams', 'viewFunds'],
  // «النقل والقهوة»: a member's transport paid, coffee sold, the kinds of coffee and their price
  transportCoffee: ['add', 'edit', 'manageTypes', 'delete'],
  // «الانشغالات»: everyone writes and sees their own; view = all of them, reply = the answer, delete
  feedback: ['reply', 'delete'],
  // «الغيابات»: every member asks for theirs; «add» records one for members; «approve» sees all of them and accepts or refuses
  absences: ['add', 'approve', 'delete'],
  usersAndRoles: ['viewUsers', 'addUsers', 'editUsers', 'deleteUsers', 'viewRoles', 'addRoles', 'editRoles', 'deleteRoles'],
};

/** The sections grouped by domain (as the sidebar), in the order the role editors show them */
export const PERMISSION_DOMAINS: { key: string; label: string; modules: PermissionModule[] }[] = [
  // «الإدارة»: the tasks, the appointments, the program, the coverages, then the members, the advertisements, the reception desk…
  { key: 'admin', label: 'الإدارة', modules: ['tasks', 'appointments', 'program', 'coverages', 'meetings', 'dailyTasks', 'members', 'reception', 'feedback', 'absences', 'ads', 'advertisersContracts', 'honors', 'bag', 'passwords'] },
  { key: 'finance', label: 'المالية', modules: ['dashboard', 'payments', 'funds', 'debts', 'reports', 'transportCoffee'] },
  { key: 'equipment', label: 'العتاد', modules: ['equipment', 'equipmentOperations'] },
  { key: 'hr', label: 'الموارد البشرية', modules: ['hr'] },
  { key: 'docs', label: 'الإدارة والوثائق', modules: ['missionOrders', 'exitPermits', 'correspondences', 'certificates', 'certificateTemplates', 'visits'] },
  { key: 'meetings', label: 'الإجتماعات', modules: ['decisions', 'damageReports'] },
  { key: 'monitoring', label: 'الرصد والتخطيط والتحرير', modules: ['agenda'] },
  // «إدارة النظام»: only the users and roles, the very last
  { key: 'system', label: 'إدارة النظام', modules: ['usersAndRoles'] },
];

export const ALL_MODULES = PERMISSION_DOMAINS.flatMap(d => d.modules);

/** «إدارة النظام» the very last */
const BOTTOM_DOMAINS = ['system'];

/**
 * The sections shown in the roles' windows: only the pages shown (core/constant/visiblePages.ts). The hidden pages'
 * permissions are kept as they are stored, just not shown.
 */
export const SHOWN_MODULES: PermissionModule[] = ALL_MODULES.filter(m => VISIBLE_MODULES.includes(m));

/** The groups shown (each with its shown sections), «إدارة النظام» last */
export const SHOWN_DOMAINS = PERMISSION_DOMAINS
  .map(d => ({ ...d, modules: d.modules.filter(m => SHOWN_MODULES.includes(m)) }))
  .filter(d => d.modules.length > 0);

/** The groups in the role's window, the same for every member: «إدارة النظام» last */
export const ROLE_DOMAINS = [
  ...SHOWN_DOMAINS.filter(d => !BOTTOM_DOMAINS.includes(d.key)),
  ...BOTTOM_DOMAINS.map(k => SHOWN_DOMAINS.find(d => d.key === k)!).filter(Boolean),
];

const buildPermissions = (value: boolean): AppPermissions => {
  const result: Record<string, Record<string, boolean>> = {};
  ALL_MODULES.forEach(m => {
    result[m] = { view: value };
    MODULE_ACTIONS[m].forEach(a => { result[m][a] = value; });
  });
  // usersAndRoles keeps its own "view" flag next to viewUsers / viewRoles
  return result as unknown as AppPermissions;
};

export const defaultPermissions: AppPermissions = buildPermissions(true);
export const emptyPermissions: AppPermissions = buildPermissions(false);

/** Version written with every saved role */
const PERMISSIONS_VERSION = 1;

/** Permissions as stored (a role's, or a member's own): with the version */
export const serializePermissions = (p: AppPermissions) => JSON.stringify({ ...p, _v: PERMISSIONS_VERSION });

/* eslint-disable @typescript-eslint/no-explicit-any -- roles come untyped from the API */

/**
 * Stored permissions → full AppPermissions: every section and action, off unless stored on.
 * No stored permissions at all (no role, or a role without permissions) = no permission.
 * The roles made before (only «المهام اليومية», its «editStatus»): read as «changeStatus».
 */
export const parsePermissions = (parsed: any): AppPermissions => {
  const result: Record<string, Record<string, boolean>> = {};
  ALL_MODULES.forEach(m => {
    const stored = { ...(parsed?.[m] || {}) };
    if (m === 'dailyTasks' && stored.editStatus !== undefined && stored.changeStatus === undefined) stored.changeStatus = stored.editStatus;
    const merged: Record<string, boolean> = { ...(emptyPermissions[m] as Record<string, boolean>) };
    Object.keys(merged).forEach(k => { if (stored[k] === true) merged[k] = true; });
    result[m] = merged;
  });
  return result as unknown as AppPermissions;
};

/** A user with no role (or a role without stored permissions): nothing to manage, only their own space */
export const NO_ROLE_PERMISSIONS: AppPermissions = parsePermissions(null);

export class RoleModel {
  id: string;
  name: string;
  accessLevel: 'full' | 'partial';
  permissions: AppPermissions;
  /** The roles page's section it is in ('' : none) */
  sectionId: string;

  constructor({ id, name, accessLevel, permissions, sectionId = '' }: { id: string, name: string, accessLevel: 'full' | 'partial', permissions: AppPermissions, sectionId?: string }) {
    this.id = id;
    this.name = name;
    this.accessLevel = accessLevel;
    this.permissions = permissions;
    this.sectionId = sectionId;
  }

  static fromJson(json: any): RoleModel {
    if (Array.isArray(json) && json.length > 0) {
      json = json[0];
    }
    const accessLevelRaw = json?.type || json?.accessLevel || 'partial';
    const accessLevel = String(accessLevelRaw).toLowerCase();

    if (accessLevel === 'full') {
      return new RoleModel({
        id: json.id?.toString() || '',
        name: json.name || '',
        accessLevel: 'full',
        permissions: defaultPermissions,
        sectionId: json.section_id ? String(json.section_id) : '',
      });
    }

    let parsedPermissions = emptyPermissions;

    if (json.permissions) {
      try {
        const parsed = typeof json.permissions === 'string' ? JSON.parse(json.permissions) : json.permissions;
        parsedPermissions = parsePermissions(parsed);
      } catch {
        parsedPermissions = emptyPermissions;
      }
    }

    return new RoleModel({
      id: json.id?.toString() || '',
      name: json.name || '',
      accessLevel: 'partial',
      permissions: parsedPermissions,
      sectionId: json.section_id ? String(json.section_id) : '',
    });
  }

  toJson(): any {
    return {
      id: this.id,
      name: this.name,
      type: this.accessLevel,
      permissions: JSON.stringify({ ...this.permissions, _v: PERMISSIONS_VERSION })
    };
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
