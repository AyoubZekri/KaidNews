import {
  Users, UserCog, FileSignature, Megaphone, FileText, LogOut, Mail, Award, LayoutTemplate, CalendarCheck, Briefcase,
  ListChecks, FileX, CalendarDays, Shield, ClipboardList, Plus, Pencil, Trash2, Printer, Search, Eye, CheckCircle,
  ClipboardCheck, Target, ListPlus, FilePen, House, CalendarClock, CalendarCog, Clock, Mic, MessagesSquare, Power, Hourglass,
} from 'lucide-react';
import type { PermissionModule } from './role_model';

export type PermissionIcon = typeof Users;

/** Each section's icon (as the sidebar's) */
export const MODULE_ICONS: Record<PermissionModule, PermissionIcon> = {
  tasks: House,
  appointments: CalendarClock,
  program: CalendarCog,
  dailyTasks: ClipboardList,
  members: Users,
  hr: UserCog,
  advertisersContracts: FileSignature,
  ads: Megaphone,
  missionOrders: FileText,
  exitPermits: LogOut,
  correspondences: Mail,
  certificates: Award,
  certificateTemplates: LayoutTemplate,
  visits: CalendarCheck,
  meetings: Briefcase,
  decisions: ListChecks,
  damageReports: FileX,
  agenda: CalendarDays,
  usersAndRoles: Shield,
};

const ACTION_ICONS: Record<string, PermissionIcon> = {
  view: Eye,
  add: Plus,
  edit: Pencil,
  delete: Trash2,
  print: Printer,
  attendance: ClipboardCheck,
  progress: Target,
  changeStatus: CheckCircle,
  slots: Clock,
  templates: LayoutTemplate,
  voice: Mic,
  chat: MessagesSquare,
  viewUpcoming: Hourglass,
  toggle: Power,
  addDetails: ListPlus,
  editDetails: FilePen,
  viewUsers: Eye,
  addUsers: Plus,
  editUsers: Pencil,
  deleteUsers: Trash2,
  viewRoles: Eye,
  addRoles: Plus,
  editRoles: Pencil,
  deleteRoles: Trash2,
};

export const actionIcon = (action: string): PermissionIcon => ACTION_ICONS[action] || Search;

/** Each group of sections in the role editors: its title's icon (as the sidebar's groups) */
export const DOMAIN_ICONS: Record<string, PermissionIcon> = {
  members: Users,
  followup: ClipboardList,
  hr: Users,
  ads: Megaphone,
  docs: FileText,
  meetings: CalendarDays,
  monitoring: CalendarDays,
  system: Shield,
};
