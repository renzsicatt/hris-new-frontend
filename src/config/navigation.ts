import type { LucideIcon } from 'lucide-react';
import {
  Award,
  BookOpenCheck,
  Briefcase,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  Network,
  UserCheck,
} from 'lucide-react';
import type { ModuleRouteKey } from '../types/hris';

export interface SidebarSubItem {
  id: number;
  key: ModuleRouteKey;
  label: string;
}

export interface SidebarNavGroup {
  id: number;
  key: string;
  label: string;
  icon: LucideIcon;
  route?: ModuleRouteKey;
  children?: SidebarSubItem[];
}

export const MAIN_WINDOW_NAV: SidebarNavGroup[] = [
  {
    id: 1,
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    route: 'dashboard',
  },
  {
    id: 2,
    key: 'personnel',
    label: 'Personnel Profile',
    icon: UserCheck,
    route: 'personnel-profile',
  },
  {
    id: 3,
    key: 'organization',
    label: 'Organization',
    icon: Network,
    children: [
      { id: 301, key: 'org-plantilla', label: 'Plantilla' },
      { id: 302, key: 'org-succession', label: 'Succession Plan' },
      { id: 303, key: 'org-cps', label: 'Generate CPS' },
      { id: 304, key: 'org-request-coe', label: 'Request COE' },
      { id: 305, key: 'org-change-designation', label: 'Change Designation' },
      { id: 306, key: 'org-change-office', label: 'Change Office' },
      { id: 307, key: 'org-chart', label: 'Organizational Chart' },
    ],
  },
  {
    id: 4,
    key: 'recruitment',
    label: 'Recruitment & Placement',
    icon: Briefcase,
    children: [
      { id: 401, key: 'rsp-unfilled-positions', label: 'Unfilled Positions' },
      { id: 402, key: 'rsp-applicant-profile', label: 'Applicant Profile' },
      { id: 403, key: 'rsp-applicant-exam', label: 'Applicant for Exam' },
      { id: 404, key: 'rsp-applicant-interview', label: 'Applicant for Interview' },
      { id: 405, key: 'rsp-applicant-background', label: 'Background Check' },
      { id: 406, key: 'rsp-applicants-pool', label: 'Applicants Pool' },
      { id: 407, key: 'rsp-deliberation', label: 'Deliberation' },
      { id: 408, key: 'rsp-appointment', label: 'Appointment Processed' },
      { id: 409, key: 'rsp-separation', label: 'Separation' },
      { id: 410, key: 'rsp-promotion', label: 'Promotion' },
    ],
  },
  {
    id: 5,
    key: 'learning',
    label: 'Learning & Development',
    icon: BookOpenCheck,
    children: [
      { id: 501, key: 'lnd-training-titles', label: 'List of Training' },
      { id: 502, key: 'lnd-speakers', label: 'Resource Speaker' },
      { id: 503, key: 'lnd-training-schedule', label: 'Training Schedule' },
      { id: 504, key: 'lnd-employee-training', label: 'Employee Training' },
      { id: 505, key: 'lnd-rrso-batch', label: 'RRSO Batches' },
    ],
  },
  {
    id: 6,
    key: 'performance',
    label: 'Performance Management',
    icon: Gauge,
    children: [
      { id: 601, key: 'pm-employee-ipcr', label: 'Employee IPCR' },
      { id: 602, key: 'pm-office-opcr', label: 'Office OPCR' },
    ],
  },
  {
    id: 7,
    key: 'rewards',
    label: 'Rewards & Recognition',
    icon: Award,
    route: 'rewards-recognition',
  },
  {
    id: 8,
    key: 'records',
    label: 'Records Management',
    icon: FolderKanban,
    route: 'records-report-center',
  },
];
