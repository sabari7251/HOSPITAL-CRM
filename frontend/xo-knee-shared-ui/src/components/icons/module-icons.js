/**
 * Module Icon Mappings
 * Maps each module to its primary Lucide icons
 */
import React from 'react';
import { Activity, Users, Pill, DollarSign, HeartHandshake, Zap, Package, Phone, Mail, Wrench, Box, BarChart3, Settings, GraduationCap, Star, Stethoscope, Briefcase, Building2, Heart, Calendar, Inbox, LineChart, Shield, } from 'lucide-react';
/**
 * Module icon library
 * Each module maps to its primary and secondary icons
 */
export const MODULE_ICONS = {
    // Clinical Management
    his: {
        primary: Activity,
        secondary: {
            patients: Users,
            admissions: Heart,
            appointments: Calendar,
            medicalRecords: Pill,
            reports: BarChart3,
        },
    },
    opd: {
        primary: Stethoscope,
        secondary: {
            queue: Users,
            consultations: Stethoscope,
            prescriptions: Pill,
            followups: LineChart,
            analytics: BarChart3,
        },
    },
    pacs: {
        primary: Zap,
        secondary: {
            imaging: Activity,
            reports: BarChart3,
            archive: Box,
        },
    },
    lims: {
        primary: Zap,
        secondary: {
            labTests: Pill,
            results: BarChart3,
            samples: Box,
        },
    },
    physio: {
        primary: HeartHandshake,
        secondary: {
            sessions: Calendar,
            patients: Users,
            progress: LineChart,
        },
    },
    // Business Management
    billing: {
        primary: DollarSign,
        secondary: {
            invoices: Briefcase,
            payments: DollarSign,
            insurance: Shield,
            reports: BarChart3,
        },
    },
    hr: {
        primary: Users,
        secondary: {
            employees: Users,
            payroll: DollarSign,
            attendance: Calendar,
            leave: Inbox,
            performance: LineChart,
        },
    },
    'supply-chain': {
        primary: Package,
        secondary: {
            inventory: Box,
            orders: Briefcase,
            vendors: Building2,
            stock: Package,
            reports: BarChart3,
        },
    },
    // Operations
    'call-center': {
        primary: Phone,
        secondary: {
            calls: Phone,
            queue: Users,
            reports: BarChart3,
        },
    },
    communication: {
        primary: Mail,
        secondary: {
            sms: Phone,
            email: Mail,
            notifications: Activity,
        },
    },
    maintenance: {
        primary: Wrench,
        secondary: {
            requests: Briefcase,
            schedule: Calendar,
            history: BarChart3,
        },
    },
    'asset-management': {
        primary: Box,
        secondary: {
            assets: Box,
            depreciation: LineChart,
            tracking: Activity,
        },
    },
    // Advanced Modules
    pes: {
        primary: GraduationCap,
        secondary: {
            courses: GraduationCap,
            trainees: Users,
            exams: Calendar,
        },
    },
    premium: {
        primary: Star,
        secondary: {
            services: Star,
            subscriptions: DollarSign,
        },
    },
    reports: {
        primary: BarChart3,
        secondary: {
            financial: DollarSign,
            clinical: Activity,
            dashboards: BarChart3,
            analytics: LineChart,
        },
    },
    settings: {
        primary: Settings,
        secondary: {
            general: Settings,
            users: Users,
            roles: Shield,
            config: Wrench,
        },
    },
};
/**
 * Get icon for a module
 */
export function getModuleIcon(moduleId) {
    const moduleConfig = MODULE_ICONS[moduleId];
    if (!moduleConfig)
        return React.createElement(Activity, { size: 32 }); // fallback
    return React.createElement(moduleConfig.primary, { size: 32 });
}
/**
 * Get secondary icons for a module section
 */
export function getModuleSecondaryIcons(moduleId) {
    const moduleConfig = MODULE_ICONS[moduleId];
    return moduleConfig?.secondary;
}
/**
 * Get icon component for a specific navigation item
 */
export function getNavIcon(moduleId, navKey, size = 20) {
    const moduleConfig = MODULE_ICONS[moduleId];
    if (!moduleConfig)
        return React.createElement(Activity, { size });
    const iconComponent = moduleConfig.secondary?.[navKey];
    if (!iconComponent)
        return React.createElement(Activity, { size });
    return React.createElement(iconComponent, { size });
}
// Re-export commonly used icons for convenience
export { Activity, Users, Pill, DollarSign, HeartHandshake, Zap, Package, Phone, Mail, Wrench, Box, BarChart3, Settings, GraduationCap, Star, Stethoscope, Briefcase, Building2, Heart, Calendar, Inbox, LineChart, };
//# sourceMappingURL=module-icons.js.map