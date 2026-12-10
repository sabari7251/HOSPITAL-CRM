/**
 * Module Configuration
 * Central registry of all ERP modules for the XO Knee Clinic OS.
 *
 * The canonical catalogue is 18 modules, grouped (for reference only) into
 * two categories: 'clinical' and 'non-clinical'. The UI lists them flat.
 */
/**
 * All ERP Modules Configuration (18 modules).
 */
export const MODULES_CONFIG = [
    // ---- Non-Clinical ----
    {
        id: 'crm',
        title: 'CRM',
        description: 'Patient acquisition: WhatsApp & email, call centre, social media, campaigns',
        icon: 'MessageSquare',
        color: '#2196F3',
        basePath: '/xo-knee-crm',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'hr',
        title: 'Human Resources',
        description: 'Employees, payroll, attendance',
        icon: 'Users',
        color: '#FF6F00',
        basePath: '/xo-knee-hr',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'billing-finance',
        title: 'Billing & Finance',
        description: 'Invoicing, payments, financial reports',
        icon: 'DollarSign',
        color: '#F44336',
        basePath: '/xo-knee-billing-finance',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'supply-chain',
        title: 'Supply Chain',
        description: 'Procurement, inventory, stock management',
        icon: 'Truck',
        color: '#795548',
        basePath: '/xo-knee-supply-chain',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'asset-management',
        title: 'Asset Management',
        description: 'Medical equipment and asset tracking',
        icon: 'Package',
        color: '#009688',
        basePath: '/xo-knee-asset-management',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'maintenance',
        title: 'Maintenance Management',
        description: 'Hospital facility maintenance and work orders',
        icon: 'Wrench',
        color: '#673AB7',
        basePath: '/xo-knee-maintenance',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'reports-analytics',
        title: 'Reports & Analytics',
        description: 'Business intelligence, KPIs and operational reports',
        icon: 'BarChart3',
        color: '#4CAF50',
        basePath: '/xo-knee-reports-analytics',
        enabled: true,
        version: '1.0.0',
        category: 'non-clinical',
    },
    // ---- Clinical ----
    {
        id: 'prom',
        title: 'PROM',
        description: 'Patient-reported outcome measures: questionnaires, scoring, follow-up',
        icon: 'ClipboardList',
        color: '#3F51B5',
        basePath: '/xo-knee-prom',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'opd',
        title: 'OPD',
        description: 'Out-patient department consultations & management',
        icon: 'Users',
        color: '#00BCD4',
        basePath: '/xo-knee-opd',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'pes',
        title: 'Patient Engagement (PES)',
        description: 'Patient engagement post registration',
        icon: 'HeartHandshake',
        color: '#607D8B',
        basePath: '/xo-knee-pes',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'physio',
        title: 'Physiotherapy',
        description: 'Physical therapy sessions & rehabilitation plans',
        icon: 'Activity',
        color: '#FF9800',
        basePath: '/xo-knee-physio',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'ip',
        title: 'IP (In-Patient)',
        description: 'In-patient admission, ward and care management',
        icon: 'BedDouble',
        color: '#3F51B5',
        basePath: '/xo-knee-ip',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'cssd',
        title: 'CSSD',
        description: 'Central sterile supply department operations',
        icon: 'PackageCheck',
        color: '#009688',
        basePath: '/xo-knee-cssd',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'his',
        title: 'HIS',
        description: 'Hospital information system: records, admissions, discharges',
        icon: 'Activity',
        color: '#2196F3',
        basePath: '/xo-knee-his',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'pulmonary-testing',
        title: 'Pulmonary Testing',
        description: 'Pulmonary function tests and respiratory assessment',
        icon: 'Stethoscope',
        color: '#9C27B0',
        basePath: '/xo-knee-pulmonary-testing',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'lims',
        title: 'LIMS',
        description: 'Laboratory information system: tests & results',
        icon: 'Beaker',
        color: '#9C27B0',
        basePath: '/xo-knee-lims',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'rehab-centre',
        title: 'Rehab Centre',
        description: 'Rehabilitation services and treatment plans',
        icon: 'HeartPulse',
        color: '#E91E63',
        basePath: '/xo-knee-rehab-centre',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'pacs',
        title: 'PACS',
        description: 'Picture archiving & communication (medical imaging / DICOM)',
        icon: 'Image',
        color: '#4CAF50',
        basePath: '/xo-knee-pacs',
        enabled: true,
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'patient-portal',
        title: 'Patients Portal',
        description: 'Patient self-service portal for appointments & records',
        icon: 'UserRound',
        color: '#00BCD4',
        basePath: '/xo-knee-patient-portal',
        enabled: false, // Not yet set up as federated remote
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'call-center',
        title: 'Call Center',
        description: 'Inbound & outbound call centre operations',
        icon: 'Phone',
        color: '#00ACC1',
        basePath: '/xo-knee-call-center',
        enabled: false, // Not yet set up as federated remote
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'communication',
        title: 'Communication',
        description: 'Multi-channel messaging & broadcasts',
        icon: 'MessageSquare',
        color: '#5C6BC0',
        basePath: '/xo-knee-communication',
        enabled: false, // Not yet set up as federated remote
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'enterprise-software',
        title: 'Enterprise Software',
        description: 'Enterprise systems, licensing & integrations',
        icon: 'Building2',
        color: '#455A64',
        basePath: '/xo-knee-enterprise-software',
        enabled: false, // Not yet set up as federated remote
        version: '1.0.0',
        category: 'non-clinical',
    },
    {
        id: 'prem',
        title: 'PREM',
        description: 'Patient-reported experience measures',
        icon: 'Smile',
        color: '#EC407A',
        basePath: '/xo-knee-prem',
        enabled: false, // Not yet set up as federated remote
        version: '1.0.0',
        category: 'clinical',
    },
    {
        id: 'whatsapp-email',
        title: 'WhatsApp & Email',
        description: 'WhatsApp & email outreach and campaigns',
        icon: 'Mail',
        color: '#26A69A',
        basePath: '/xo-knee-whatsapp-email',
        enabled: false, // Not yet set up as federated remote
        version: '1.0.0',
        category: 'non-clinical',
    },
];
/**
 * Module-specific Navigation Configurations.
 * Kept minimal; modules fall back to the default nav until they define their own.
 */
export const MODULE_NAVIGATIONS = {
    default: [
        {
            key: 'dashboard',
            label: 'Dashboard',
            icon: 'BarChart3',
            path: '/dashboard',
        },
        {
            key: 'settings',
            label: 'Settings',
            icon: 'Settings',
            path: '/settings',
        },
    ],
};
/**
 * Get module by ID
 */
export function getModule(moduleId) {
    return MODULES_CONFIG.find((m) => m.id === moduleId);
}
/**
 * Get all enabled modules
 */
export function getEnabledModules() {
    return MODULES_CONFIG.filter((m) => m.enabled);
}
/**
 * Get navigation items for a module
 */
export function getModuleNavigation(moduleId) {
    return MODULE_NAVIGATIONS[moduleId] || MODULE_NAVIGATIONS.default;
}
/**
 * Get module by path
 */
export function getModuleByPath(path) {
    return MODULES_CONFIG.find((m) => path.startsWith(m.basePath));
}
//# sourceMappingURL=modules.config.js.map