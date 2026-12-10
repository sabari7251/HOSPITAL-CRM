/**
 * Module Configuration
 * 
 * Defines all 24 MFE modules with metadata for navigation and display
 */

export interface ModuleConfig {
  id: string;
  name: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  category: string;
  color: string;
  permissions?: string[];
  roles?: string[];
}

export const MODULES: ModuleConfig[] = [
  // Healthcare Modules (9)
  {
    id: 'his',
    name: 'HIS',
    title: 'Hospital Information System',
    description: 'Hospital information management and patient records',
    icon: 'LocalHospital',
    path: '/his',
    category: 'Healthcare',
    color: '#1976d2',
  },
  {
    id: 'opd',
    name: 'OPD',
    title: 'Out Patient Department',
    description: 'Out-patient consultation and management',
    icon: 'Healing',
    path: '/opd',
    category: 'Healthcare',
    color: '#0288d1',
  },
  {
    id: 'ip',
    name: 'IP',
    title: 'In-Patient',
    description: 'In-patient admission and ward management',
    icon: 'Hotel',
    path: '/ip',
    category: 'Healthcare',
    color: '#0097a7',
  },
  {
    id: 'pacs',
    name: 'PACS',
    title: 'Picture Archiving System',
    description: 'Medical imaging and radiology management',
    icon: 'ImageSearch',
    path: '/pacs',
    category: 'Healthcare',
    color: '#00838f',
  },
  {
    id: 'lims',
    name: 'LIMS',
    title: 'Laboratory Management',
    description: 'Laboratory information and test management',
    icon: 'Science',
    path: '/lims',
    category: 'Healthcare',
    color: '#00796b',
  },
  {
    id: 'physio',
    name: 'Physio',
    title: 'Physiotherapy',
    description: 'Physiotherapy sessions and treatment plans',
    icon: 'FitnessCenter',
    path: '/physio',
    category: 'Healthcare',
    color: '#388e3c',
  },
  {
    id: 'prom',
    name: 'PrOM',
    title: 'Patient Reported Outcomes',
    description: 'Patient outcome measurement and tracking',
    icon: 'AssignmentTurnedIn',
    path: '/prom',
    category: 'Healthcare',
    color: '#43a047',
  },
  {
    id: 'pes',
    name: 'PES',
    title: 'Patient Experience Survey',
    description: 'Patient satisfaction and feedback surveys',
    icon: 'RateReview',
    path: '/pes',
    category: 'Healthcare',
    color: '#558b2f',
  },
  {
    id: 'pulmonary-testing',
    name: 'Pulmonary Testing',
    title: 'Pulmonary Function Tests',
    description: 'Pulmonary testing and respiratory management',
    icon: 'AirlineSeatFlat',
    path: '/pulmonary-testing',
    category: 'Healthcare',
    color: '#689f38',
  },

  // Operations Modules (4)
  {
    id: 'asset-management',
    name: 'Asset Management',
    title: 'Asset Management System',
    description: 'Asset tracking and maintenance scheduling',
    icon: 'Inventory',
    path: '/asset-management',
    category: 'Operations',
    color: '#f57c00',
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    title: 'Maintenance Management',
    description: 'Equipment and facility maintenance',
    icon: 'BuildCircle',
    path: '/maintenance',
    category: 'Operations',
    color: '#e65100',
  },
  {
    id: 'prem',
    name: 'Premises',
    title: 'Premises Management',
    description: 'Building and facility management',
    icon: 'Domain',
    path: '/prem',
    category: 'Operations',
    color: '#ff6f00',
  },
  {
    id: 'cssd',
    name: 'CSSD',
    title: 'Central Sterile Supply',
    description: 'Sterilization and supply chain management',
    icon: 'SettingsEthernet',
    path: '/cssd',
    category: 'Operations',
    color: '#ffa000',
  },

  // CRM Module
  {
    id: 'crm',
    name: 'CRM',
    title: 'Customer Relationship Management',
    description: 'Customer interactions and relationship tracking',
    icon: 'Group',
    path: '/crm',
    category: 'Sales/Support',
    color: '#d32f2f',
  },

  // Finance Module
  {
    id: 'billing-finance',
    name: 'Billing & Finance',
    title: 'Billing and Finance',
    description: 'Invoicing, payments, and financial management',
    icon: 'PaymentMethod',
    path: '/billing-finance',
    category: 'Finance',
    color: '#7b1fa2',
  },

  // HR Module
  {
    id: 'hr',
    name: 'HR',
    title: 'Human Resources',
    description: 'Employee management and HR operations',
    icon: 'People',
    path: '/hr',
    category: 'HR',
    color: '#512da8',
  },

  // Patient Module
  {
    id: 'patient-portal',
    name: 'Patient Portal',
    title: 'Patient Portal',
    description: 'Patient self-service and appointment booking',
    icon: 'PersonAdd',
    path: '/patient-portal',
    category: 'Patient',
    color: '#303f9f',
  },

  // Support Module
  {
    id: 'call-center',
    name: 'Call Center',
    title: 'Call Center Management',
    description: 'Call handling and customer support',
    icon: 'PhoneIncoming',
    path: '/call-center',
    category: 'Support',
    color: '#1a237e',
  },

  // Communication Modules (2)
  {
    id: 'communication',
    name: 'Communication',
    title: 'Internal Communication',
    description: 'Internal messaging and announcements',
    icon: 'Sms',
    path: '/communication',
    category: 'Communication',
    color: '#00897b',
  },
  {
    id: 'whatsapp-email',
    name: 'WhatsApp Email',
    title: 'WhatsApp & Email Integration',
    description: 'WhatsApp and email communication channels',
    icon: 'MailOutline',
    path: '/whatsapp-email',
    category: 'Communication',
    color: '#004d40',
  },

  // Analytics Module
  {
    id: 'reports-analytics',
    name: 'Reports & Analytics',
    title: 'Reports and Analytics',
    description: 'Business intelligence and analytics dashboard',
    icon: 'Assessment',
    path: '/reports-analytics',
    category: 'Analytics',
    color: '#4caf50',
  },

  // Supply Chain Module
  {
    id: 'supply-chain',
    name: 'Supply Chain',
    title: 'Supply Chain Management',
    description: 'Inventory and supply chain operations',
    icon: 'LocalShipping',
    path: '/supply-chain',
    category: 'Supply',
    color: '#2196f3',
  },

  // Rehab Module
  {
    id: 'rehab-centre',
    name: 'Rehab Centre',
    title: 'Rehabilitation Centre',
    description: 'Rehabilitation services and treatment plans',
    icon: 'DirectionsRun',
    path: '/rehab-centre',
    category: 'Rehab',
    color: '#ff5722',
  },

  // Enterprise Module
  {
    id: 'enterprise-software',
    name: 'Enterprise Software',
    title: 'Enterprise Software',
    description: 'Enterprise-wide tools and utilities',
    icon: 'Business',
    path: '/enterprise-software',
    category: 'Enterprise',
    color: '#616161',
  },
];

/**
 * Get module by ID
 */
export function getModuleById(id: string): ModuleConfig | undefined {
  return MODULES.find(m => m.id === id);
}

/**
 * Get modules by category
 */
export function getModulesByCategory(category: string): ModuleConfig[] {
  return MODULES.filter(m => m.category === category);
}

/**
 * Get all categories
 */
export function getAllCategories(): string[] {
  return [...new Set(MODULES.map(m => m.category))];
}

/**
 * Module stats
 */
export const MODULE_STATS = {
  total: MODULES.length,
  categories: getAllCategories().length,
  byCategory: getAllCategories().reduce(
    (acc, cat) => {
      acc[cat] = getModulesByCategory(cat).length;
      return acc;
    },
    {} as Record<string, number>
  ),
};
