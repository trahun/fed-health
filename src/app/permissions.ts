import type { Role } from '@/features/auth';

const ALL: Role[] = ['researcher', 'hospital_admin', 'clinician'];
const STAFF: Role[] = ['researcher', 'hospital_admin'];

export interface NavItem {
  to: string;
  label: string;
  roles: Role[];
}

/** Single source of truth for navigation and route protection. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Overview', roles: ALL },
  { to: '/experiments', label: 'Experiments', roles: STAFF },
  { to: '/nodes', label: 'Hospital nodes', roles: STAFF },
  { to: '/prediction', label: 'Risk prediction', roles: ALL },
  { to: '/notifications', label: 'Notifications', roles: ALL },
  { to: '/settings', label: 'Settings', roles: ALL },
];

export const STAFF_ROLES = STAFF;
export const canManageExperiments = (role: Role) => role === 'researcher';
export const canManageNodes = (role: Role) => role === 'hospital_admin';
