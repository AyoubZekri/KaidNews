/**
 * The pages shown for now: the sidebar lists only these, and the roles' permissions show only their sections.
 * The other pages are hidden (their code kept). To show one again, add its name to VISIBLE_PAGES.
 */
export const VISIBLE_PAGES: string[] = ['Home', 'Appointments', 'Program', 'Coverages', 'Meetings', 'Reception', 'Equipment', 'EquipmentOperations', 'Finance', 'TransportCoffee', 'Payments', 'Funds', 'Debts', 'Reports', 'Feedback', 'Absences', 'Ads', 'Honors', 'Bag', 'Passwords', 'Members', 'Roles'];

/** Each page of the sidebar (its name there) and its sections in the roles' permissions */
export const PAGE_MODULES: Record<string, string[]> = {
  // OEO's home page (the tasks) and its appointments
  Home: ['tasks'],
  Appointments: ['appointments'],
  Program: ['program'],
  Coverages: ['coverages'],
  Reception: ['reception'],
  Passwords: ['passwords'],
  Feedback: ['feedback'],
  Absences: ['absences'],
  Meetings: ['meetings'],
  Ads: ['ads'],
  // «الحقيبة الرقمية»
  Bag: ['bag'],
  // «سجلّ الوفاء والتحفيز»
  Honors: ['honors'],
  // «العتاد» and «عمليات العتاد» (OEO's)
  Equipment: ['equipment'],
  EquipmentOperations: ['equipmentOperations'],
  Finance: ['dashboard'],
  TransportCoffee: ['transportCoffee'],
  Payments: ['payments'],
  Funds: ['funds'],
  Debts: ['debts'],
  Reports: ['reports'],
  Tasks: ['dailyTasks'],
  Members: ['members'],
  Roles: ['usersAndRoles'],
  HR: ['hr'],
  AdsRevenues: ['advertisersContracts', 'ads'],
  AdminDocs: ['missionOrders', 'exitPermits', 'correspondences', 'certificates', 'certificateTemplates', 'visits'],
  MeetingsGroup: ['meetings', 'decisions', 'damageReports'],
  MonitoringPlanning: ['agenda'],
};

/** The permission sections of the pages shown */
export const VISIBLE_MODULES: string[] = VISIBLE_PAGES.flatMap(page => PAGE_MODULES[page] || []);
