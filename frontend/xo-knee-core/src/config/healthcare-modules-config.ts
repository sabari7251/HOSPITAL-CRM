/**
 * Knee Clinic ERP Modules Configuration
 *
 * Single source of truth (category-grouped) for:
 * - Sidebar navigation structure
 * - Module dashboard cards
 * - Module routing
 *
 * 18 modules across two reference categories: Clinical and Non-Clinical.
 */

import type { ModuleCategory } from '@xo-knee/shared-ui';
import {
  Stethoscope,
  UsersRound,
  UserRound,
  Image,
  Beaker,
  Activity,
  HeartHandshake,
  HeartPulse,
  BedDouble,
  PackageCheck,
  DollarSign,
  Briefcase,
  Truck,
  Wrench,
  Package,
  MessageSquare,
  BarChart3,
} from 'lucide-react';

/**
 * Complete Knee Clinic ERP module structure.
 * Dynamically generates sidebar and dashboard.
 */
export const healthcareModulesConfig: ModuleCategory[] = [
  {
    id: 'clinical',
    code: 'CLINICAL',
    label: 'Clinical',
    icon: Stethoscope,
    iconName: 'Stethoscope',
    description: 'Clinical and patient-care modules',
    color: '#0EA5E9',
    order: 1,
    modules: [
      {
        id: 'opd',
        code: 'OPD',
        label: 'OPD',
        icon: UsersRound,
        iconName: 'UsersRound',
        route: '/xo-knee-opd',
        description: 'Out-patient department consultations & management',
        color: '#E7F7F8',
        version: '1.0.0',
      },
      {
        id: 'pes',
        code: 'PES',
        label: 'Patient Engagement (PES)',
        icon: HeartHandshake,
        iconName: 'HeartHandshake',
        route: '/xo-knee-pes',
        description: 'Patient engagement post registration',
        color: '#E8F0FF',
        version: '1.0.0',
      },
      {
        id: 'physio',
        code: 'PHYSIO',
        label: 'Physiotherapy',
        icon: Activity,
        iconName: 'Activity',
        route: '/xo-knee-physio',
        description: 'Physical therapy sessions & rehabilitation plans',
        color: '#FFEAF0',
        version: '1.0.0',
      },
      {
        id: 'ip',
        code: 'IP',
        label: 'IP (In-Patient)',
        icon: BedDouble,
        iconName: 'BedDouble',
        route: '/xo-knee-ip',
        description: 'In-patient admission, ward and care management',
        color: '#E8F0FF',
        version: '1.0.0',
      },
      {
        id: 'cssd',
        code: 'CSSD',
        label: 'CSSD',
        icon: PackageCheck,
        iconName: 'PackageCheck',
        route: '/xo-knee-cssd',
        description: 'Central sterile supply department operations',
        color: '#E7F7F8',
        version: '1.0.0',
      },
      {
        id: 'his',
        code: 'HIS',
        label: 'HIS',
        icon: Stethoscope,
        iconName: 'Stethoscope',
        route: '/xo-knee-his',
        description: 'Hospital information system: records, admissions, discharges',
        color: '#E8F0FF',
        version: '1.0.0',
      },
      {
        id: 'pulmonary-testing',
        code: 'PULM',
        label: 'Pulmonary Testing',
        icon: Stethoscope,
        iconName: 'Stethoscope',
        route: '/xo-knee-pulmonary-testing',
        description: 'Pulmonary function tests and respiratory assessment',
        color: '#F1E9FF',
        version: '1.0.0',
      },
      {
        id: 'lims',
        code: 'LIMS',
        label: 'LIMS',
        icon: Beaker,
        iconName: 'Beaker',
        route: '/xo-knee-lims',
        description: 'Laboratory information system: tests & results',
        color: '#FFF4DF',
        version: '1.0.0',
      },
      {
        id: 'rehab-centre',
        code: 'REHAB',
        label: 'Rehab Centre',
        icon: HeartPulse,
        iconName: 'HeartPulse',
        route: '/xo-knee-rehab-centre',
        description: 'Rehabilitation services and treatment plans',
        color: '#FFEAF0',
        version: '1.0.0',
      },
      {
        id: 'pacs',
        code: 'PACS',
        label: 'PACS',
        icon: Image,
        iconName: 'Image',
        route: '/xo-knee-pacs',
        description: 'Picture archiving & communication (medical imaging / DICOM)',
        color: '#E7F7F8',
        version: '1.0.0',
      },
      {
        id: 'patient-portal',
        code: 'PATIENT',
        label: 'Patients Portal',
        icon: UserRound,
        iconName: 'UserRound',
        route: '/xo-knee-patient-portal',
        description: 'Patient self-service portal for appointments & records',
        color: '#F1E9FF',
        version: '1.0.0',
      },
    ],
  },

  {
    id: 'non-clinical',
    code: 'NON_CLINICAL',
    label: 'Non-Clinical',
    icon: Briefcase,
    iconName: 'Briefcase',
    description: 'Administrative, financial and operational modules',
    color: '#10B981',
    order: 2,
    modules: [
      {
        id: 'crm',
        code: 'CRM',
        label: 'CRM',
        icon: MessageSquare,
        iconName: 'MessageSquare',
        route: '/xo-knee-crm',
        description: 'Patient acquisition: WhatsApp & email, call centre, social media, campaigns',
        color: '#E8F0FF',
        version: '1.0.0',
      },
      {
        id: 'hr',
        code: 'HR',
        label: 'Human Resources',
        icon: Briefcase,
        iconName: 'Briefcase',
        route: '/xo-knee-hr',
        description: 'Employees, payroll, attendance',
        color: '#FFEAF0',
        version: '1.0.0',
      },
      {
        id: 'billing-finance',
        code: 'BILLING',
        label: 'Billing & Finance',
        icon: DollarSign,
        iconName: 'DollarSign',
        route: '/xo-knee-billing-finance',
        description: 'Invoicing, payments, financial reports',
        color: '#FFF0E5',
        version: '1.0.0',
      },
      {
        id: 'supply-chain',
        code: 'SUPPLY',
        label: 'Supply Chain',
        icon: Truck,
        iconName: 'Truck',
        route: '/xo-knee-supply-chain',
        description: 'Procurement, inventory, stock management',
        color: '#FFF4DF',
        version: '1.0.0',
      },
      {
        id: 'asset-management',
        code: 'ASSET',
        label: 'Asset Management',
        icon: Package,
        iconName: 'Package',
        route: '/xo-knee-asset-management',
        description: 'Medical equipment and asset tracking',
        color: '#E7F7F8',
        version: '1.0.0',
      },
      {
        id: 'maintenance',
        code: 'MAINT',
        label: 'Maintenance Management',
        icon: Wrench,
        iconName: 'Wrench',
        route: '/xo-knee-maintenance',
        description: 'Hospital facility maintenance and work orders',
        color: '#F3F4F6',
        version: '1.0.0',
      },
      {
        id: 'reports-analytics',
        code: 'REPORT',
        label: 'Reports & Analytics',
        icon: BarChart3,
        iconName: 'BarChart3',
        route: '/xo-knee-reports-analytics',
        description: 'Business intelligence, KPIs and operational reports',
        color: '#E7F7F8',
        version: '1.0.0',
      },
    ],
  },
];

/**
 * Get all modules across all categories for the dashboard
 */
export function getAllHealthcareModules() {
  return healthcareModulesConfig.flatMap((category) => category.modules);
}

/**
 * Get modules for a specific category
 */
export function getModulesByCategory(categoryId: string) {
  const category = healthcareModulesConfig.find((cat) => cat.id === categoryId);
  return category?.modules ?? [];
}

/**
 * Find a module by ID
 */
export function findModuleById(moduleId: string) {
  for (const category of healthcareModulesConfig) {
    const module = category.modules.find((m: any) => m.id === moduleId);
    if (module) return module;
  }
  return undefined;
}

/**
 * Find category by ID
 */
export function findCategoryById(categoryId: string) {
  return healthcareModulesConfig.find((cat) => cat.id === categoryId);
}

export default healthcareModulesConfig;
