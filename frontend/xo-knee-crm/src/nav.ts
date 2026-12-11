/**
 * Module navigation manifest — consumed by the HOST to render the CRM module's
 * contextual sidebar (same contract as the HR/Billing MFE nav). icon is a
 * lucide icon NAME string; path is relative to the module base
 * /{orgCode}/xo-knee-crm.
 */
export interface ModuleNavItem {
  label: string;
  path: string;
  icon?: string;
}

export interface ModuleNav {
  moduleId: string;
  moduleName: string;
  logo?: string;
  items: ModuleNavItem[];
}

const nav: ModuleNav = {
  moduleId: 'crm',
  moduleName: 'CRM',
  logo: undefined,
  items: [
    { label: 'Dashboard', path: 'dashboard', icon: 'LayoutDashboard' },
    { label: 'Leads', path: 'leads', icon: 'UserPlus' },
    { label: 'Contacts', path: 'contacts', icon: 'Users' },
    { label: 'Companies', path: 'companies', icon: 'Building2' },
    { label: 'Deals', path: 'deals', icon: 'Handshake' },
    { label: 'Activities', path: 'activities', icon: 'Activity' },
    { label: 'Tasks', path: 'tasks', icon: 'CheckSquare' },
    { label: 'Campaigns', path: 'campaigns', icon: 'Megaphone' },
    { label: 'Ad Metrics', path: 'marketing/metrics', icon: 'TrendingUp' },
    { label: 'Appointments', path: 'appointments', icon: 'CalendarDays' },
    { label: 'Services', path: 'services', icon: 'Stethoscope' },
    { label: 'Reports', path: 'reports', icon: 'BarChart3' },
    { label: 'Manager Workflow', path: 'manager-workflow', icon: 'Briefcase' },
    { label: 'Content Tasks', path: 'content-tasks', icon: 'ClipboardList' },
    { label: 'Admin', path: 'admin', icon: 'ShieldCheck' },
    { label: 'Settings', path: 'settings', icon: 'Settings' },
  ],
};

export default nav;
