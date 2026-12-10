/**
 * Seed Query Data
 *
 * Central repository for mock/fallback data used throughout the query system.
 * These are query defaults when APIs are unavailable or during offline mode.
 *
 * Structure:
 * 1. Data definitions (seedModuleCategories, seedUserProfile, etc.)
 * 2. Helper functions to query this data (getAllSeedModules, getSeedModulesByCategory, etc.)
 */
import { Stethoscope, UsersRound, UserRound, Image, Beaker, Activity, HeartHandshake, HeartPulse, BedDouble, PackageCheck, DollarSign, Briefcase, Truck, Wrench, Package, BarChart3, MessageSquare, } from 'lucide-react';
/**
 * MODULE CATEGORIES WITH NESTED MODULES (Knee Clinic OS — 18 modules)
 * Two reference categories: Clinical and Non-Clinical.
 */
export const seedModuleCategories = [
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
                description: 'Out-patient department consultations & management',
                icon: UsersRound,
                iconName: 'UsersRound',
                route: '/xo-knee-opd',
                color: '#E7F7F8',
                version: '1.0.0',
            },
            {
                id: 'pes',
                code: 'PES',
                label: 'Patient Engagement (PES)',
                description: 'Patient engagement post registration',
                icon: HeartHandshake,
                iconName: 'HeartHandshake',
                route: '/xo-knee-pes',
                color: '#E8F0FF',
                version: '1.0.0',
            },
            {
                id: 'physio',
                code: 'PHYSIO',
                label: 'Physiotherapy',
                description: 'Physical therapy sessions & rehabilitation plans',
                icon: Activity,
                iconName: 'Activity',
                route: '/xo-knee-physio',
                color: '#FFEAF0',
                version: '1.0.0',
            },
            {
                id: 'ip',
                code: 'IP',
                label: 'IP (In-Patient)',
                description: 'In-patient admission, ward and care management',
                icon: BedDouble,
                iconName: 'BedDouble',
                route: '/xo-knee-ip',
                color: '#E8F0FF',
                version: '1.0.0',
            },
            {
                id: 'cssd',
                code: 'CSSD',
                label: 'CSSD',
                description: 'Central sterile supply department operations',
                icon: PackageCheck,
                iconName: 'PackageCheck',
                route: '/xo-knee-cssd',
                color: '#E7F7F8',
                version: '1.0.0',
            },
            {
                id: 'his',
                code: 'HIS',
                label: 'HIS',
                description: 'Hospital information system: records, admissions, discharges',
                icon: Stethoscope,
                iconName: 'Stethoscope',
                route: '/xo-knee-his',
                color: '#E8F0FF',
                version: '1.0.0',
            },
            {
                id: 'pulmonary-testing',
                code: 'PULM',
                label: 'Pulmonary Testing',
                description: 'Pulmonary function tests and respiratory assessment',
                icon: Stethoscope,
                iconName: 'Stethoscope',
                route: '/xo-knee-pulmonary-testing',
                color: '#F1E9FF',
                version: '1.0.0',
            },
            {
                id: 'lims',
                code: 'LIMS',
                label: 'LIMS',
                description: 'Laboratory information system: tests & results',
                icon: Beaker,
                iconName: 'Beaker',
                route: '/xo-knee-lims',
                color: '#FFF4DF',
                version: '1.0.0',
            },
            {
                id: 'rehab-centre',
                code: 'REHAB',
                label: 'Rehab Centre',
                description: 'Rehabilitation services and treatment plans',
                icon: HeartPulse,
                iconName: 'HeartPulse',
                route: '/xo-knee-rehab-centre',
                color: '#FFEAF0',
                version: '1.0.0',
            },
            {
                id: 'pacs',
                code: 'PACS',
                label: 'PACS',
                description: 'Picture archiving & communication (medical imaging / DICOM)',
                icon: Image,
                iconName: 'Image',
                route: '/xo-knee-pacs',
                color: '#E7F7F8',
                version: '1.0.0',
            },
            {
                id: 'patient-portal',
                code: 'PATIENT',
                label: 'Patients Portal',
                description: 'Patient self-service portal for appointments & records',
                icon: UserRound,
                iconName: 'UserRound',
                route: '/xo-knee-patient-portal',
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
                description: 'Patient acquisition: WhatsApp & email, call centre, social media, campaigns',
                icon: MessageSquare,
                iconName: 'MessageSquare',
                route: '/xo-knee-crm',
                color: '#E8F0FF',
                version: '1.0.0',
            },
            {
                id: 'hr',
                code: 'HR',
                label: 'Human Resources',
                description: 'Employees, payroll, attendance',
                icon: Briefcase,
                iconName: 'Briefcase',
                route: '/xo-knee-hr',
                color: '#FFEAF0',
                version: '1.0.0',
            },
            {
                id: 'billing-finance',
                code: 'BILLING',
                label: 'Billing & Finance',
                description: 'Invoicing, payments, financial reports',
                icon: DollarSign,
                iconName: 'DollarSign',
                route: '/xo-knee-billing-finance',
                color: '#FFF0E5',
                version: '1.0.0',
            },
            {
                id: 'supply-chain',
                code: 'SUPPLY',
                label: 'Supply Chain',
                description: 'Procurement, inventory, stock management',
                icon: Truck,
                iconName: 'Truck',
                route: '/xo-knee-supply-chain',
                color: '#FFF4DF',
                version: '1.0.0',
            },
            {
                id: 'asset-management',
                code: 'ASSET',
                label: 'Asset Management',
                description: 'Medical equipment and asset tracking',
                icon: Package,
                iconName: 'Package',
                route: '/xo-knee-asset-management',
                color: '#E7F7F8',
                version: '1.0.0',
            },
            {
                id: 'maintenance',
                code: 'MAINT',
                label: 'Maintenance Management',
                description: 'Hospital facility maintenance and work orders',
                icon: Wrench,
                iconName: 'Wrench',
                route: '/xo-knee-maintenance',
                color: '#F3F4F6',
                version: '1.0.0',
            },
            {
                id: 'reports-analytics',
                code: 'REPORT',
                label: 'Reports & Analytics',
                description: 'Business intelligence, KPIs and operational reports',
                icon: BarChart3,
                iconName: 'BarChart3',
                route: '/xo-knee-reports-analytics',
                color: '#E7F7F8',
                version: '1.0.0',
            },
        ],
    },
];
/**
 * USER PROFILE SEED DATA
 * Default user for offline/initial state
 */
export const seedUserProfile = {
    id: 'user-001',
    name: 'Manickavel',
    email: 'manickavel@healthcare.com',
    organization: 'Healthcare ERP System',
    role: 'Administrator',
    avatar: 'M', // First letter for avatar
};
/**
 * MODULE STATISTICS SEED DATA
 * Analytics and aggregate data
 */
export const seedModuleStats = {
    totalModules: 18,
    activeCategories: 2,
    userPermissions: [
        'MODULES.VIEW',
        'MODULES.MANAGE',
        'ADMIN.ACCESS',
        'CONTENT.MANAGE',
    ],
};
// ============================================================================
// HELPER FUNCTIONS - Query Seeds
// ============================================================================
/**
 * Get all modules from seed data (flattened from nested categories)
 * @returns Flat array of all modules
 */
export function getAllSeedModules() {
    return seedModuleCategories.flatMap((category) => category.modules);
}
/**
 * Get modules by category ID (single category lookup)
 * @param categoryId Category identifier
 * @returns Modules in that category, or empty array if not found
 */
export function getSeedModulesByCategory(categoryId) {
    const category = seedModuleCategories.find((cat) => cat.id === categoryId);
    return category?.modules ?? [];
}
/**
 * Find single module by ID (efficient lookup)
 * @param moduleId Module identifier
 * @returns Module if found, undefined otherwise
 */
export function findSeedModuleById(moduleId) {
    for (const category of seedModuleCategories) {
        const module = category.modules.find((m) => m.id === moduleId);
        if (module)
            return module;
    }
    return undefined;
}
/**
 * Find category by ID
 * @param categoryId Category identifier
 * @returns Category if found, undefined otherwise
 */
export function findSeedCategoryById(categoryId) {
    return seedModuleCategories.find((cat) => cat.id === categoryId);
}
/**
 * Get all categories (useful for navigation)
 * @returns All categories
 */
export function getAllSeedCategories() {
    return seedModuleCategories;
}
/**
 * Get user profile (fallback default)
 * @returns Default user profile
 */
export function getDefaultUserProfile() {
    return seedUserProfile;
}
/**
 * Get module statistics (fallback default)
 * @returns Module statistics
 */
export function getDefaultModuleStats() {
    return seedModuleStats;
}
/**
 * TENANT ADMIN SIDEBAR NAVIGATION
 * Custom navigation options for tenant admin role
 * Uses dynamic imports to avoid circular dependencies
 */
export const seedTenantAdminNavItems = [];
/**
 * Initialize tenant admin nav items with icons
 * Called lazily to avoid circular import issues
 */
function initTenantAdminNavItems() {
    if (seedTenantAdminNavItems.length > 0)
        return;
    const { Home, Settings } = require('lucide-react');
    seedTenantAdminNavItems.push({
        id: 'tenant-home',
        label: 'Home',
        icon: Home,
        iconName: 'Home',
        route: '/XO-Knees/clients', // Matches the route defined in App.tsx
    }, {
        id: 'tenant-settings',
        label: 'Settings',
        icon: Settings,
        iconName: 'Settings',
        route: '/XO-Knees/settings', // Matches the route defined in App.tsx
    });
}
/**
 * Get tenant admin navigation items
 * @returns Array of navigation items for tenant admin sidebar
 */
export function getTenantAdminNavItems() {
    initTenantAdminNavItems();
    return seedTenantAdminNavItems;
}
/**
 * Convert tenant admin nav items to ModuleCategory format for HealthcareSidebar
 * @param items - Tenant admin navigation items
 * @returns ModuleCategory array compatible with HealthcareSidebar
 */
export function convertTenantAdminNavToCategories(items) {
    return items.map((item) => ({
        id: item.id,
        code: item.id.toUpperCase(),
        label: item.label,
        modules: [
            {
                id: item.id,
                code: item.id.toUpperCase(),
                label: item.label,
                icon: item.icon,
                iconName: item.iconName,
                route: item.route,
            },
        ],
    }));
}
// Default export for backward compatibility
export default seedModuleCategories;
//# sourceMappingURL=seedQuery.js.map