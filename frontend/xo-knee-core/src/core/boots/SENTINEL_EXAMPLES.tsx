/**
 * Sentinel Component Examples
 * 
 * Real-world usage patterns for the Sentinel component
 */

import { RouteConfig } from '../types';
import { filterRoutes, groupRoutesByLayout } from './Sentinel';

// ============================================================================
// EXAMPLE 1: Simple Role-Based Access
// ============================================================================

/**
 * Basic example: Different modules for different roles
 */
export function Example1_RoleBasedAccess() {
  const allRoutes: RouteConfig[] = [
    {
      name: 'OPD',
      path: '/opd',
      roles: ['doctor'],
      permissions: ['read:opd'],
      belongs: 'clinical',
    },
    {
      name: 'IPD',
      path: '/ipd',
      roles: ['doctor'],
      permissions: ['read:ipd'],
      belongs: 'clinical',
    },
    {
      name: 'Billing',
      path: '/billing',
      roles: ['billing_officer'],
      permissions: ['read:billing'],
      belongs: 'ops',
    },
    {
      name: 'User Management',
      path: '/admin/users',
      roles: ['admin'],
      permissions: ['write:users'],
      belongs: 'admin',
    },
  ];

  // Doctor sees only OPD and IPD
  const doctorRoutes = filterRoutes(
    allRoutes,
    ['doctor'], // user roles
    ['read:opd', 'read:ipd'], // user permissions
    [],
    [],
    null,
    null
  );

  console.log('Doctor routes:', doctorRoutes.map((r) => r.path));
  // Output: ['/opd', '/ipd']

  // Billing officer sees only Billing
  const billingRoutes = filterRoutes(
    allRoutes,
    ['billing_officer'],
    ['read:billing'],
    [],
    [],
    null,
    null
  );

  console.log('Billing routes:', billingRoutes.map((r) => r.path));
  // Output: ['/billing']

  // Admin sees only Admin section
  const adminRoutes = filterRoutes(
    allRoutes,
    ['admin'],
    ['write:users'],
    [],
    [],
    null,
    null
  );

  console.log('Admin routes:', adminRoutes.map((r) => r.path));
  // Output: ['/admin/users']

  return null;
}

// ============================================================================
// EXAMPLE 2: Permission-Based Access Control
// ============================================================================

/**
 * More granular control: Same role but different permissions
 */
export function Example2_PermissionBasedAccess() {
  const reportRoutes: RouteConfig[] = [
    {
      name: 'View Reports',
      path: '/reports',
      roles: ['doctor'],
      permissions: ['read:reports'],
      belongs: 'clinical',
    },
    {
      name: 'Create Report',
      path: '/reports/create',
      roles: ['doctor'],
      permissions: ['write:reports'],
      belongs: 'clinical',
    },
    {
      name: 'Delete Report',
      path: '/reports/:id/delete',
      roles: ['doctor'],
      permissions: ['delete:reports'],
      belongs: 'clinical',
    },
  ];

  // Junior doctor: read-only access
  const juniorDoctorRoutes = filterRoutes(
    reportRoutes,
    ['doctor'],
    ['read:reports'], // Cannot create or delete
    [],
    [],
    null,
    null
  );

  console.log('Junior doctor routes:', juniorDoctorRoutes.map((r) => r.path));
  // Output: ['/reports']

  // Senior doctor: full access
  const seniorDoctorRoutes = filterRoutes(
    reportRoutes,
    ['doctor'],
    ['read:reports', 'write:reports', 'delete:reports'], // All permissions
    [],
    [],
    null,
    null
  );

  console.log('Senior doctor routes:', seniorDoctorRoutes.map((r) => r.path));
  // Output: ['/reports', '/reports/create', '/reports/:id/delete']

  return null;
}

// ============================================================================
// EXAMPLE 3: Healthcare Department Filtering
// ============================================================================

/**
 * Department-specific access in healthcare system
 */
export function Example3_DepartmentFiltering() {
  const departmentRoutes: RouteConfig[] = [
    {
      name: 'OPD Dashboard',
      path: '/opd/dashboard',
      departments: ['OPD'],
      roles: ['doctor'],
      permissions: ['read:opd'],
      belongs: 'clinical',
    },
    {
      name: 'IPD Dashboard',
      path: '/ipd/dashboard',
      departments: ['IPD'],
      roles: ['doctor'],
      permissions: ['read:ipd'],
      belongs: 'clinical',
    },
    {
      name: 'Emergency',
      path: '/emergency',
      departments: ['Emergency'],
      roles: ['doctor'],
      permissions: ['read:emergency'],
      belongs: 'clinical',
    },
    {
      name: 'Cross-Department Billing',
      path: '/billing',
      departments: ['OPD', 'IPD', 'Emergency'], // Accessible from all
      roles: ['billing_officer'],
      permissions: ['read:billing'],
      belongs: 'ops',
    },
  ];

  // User with OPD access, currently in OPD
  const opdDoctorRoutes = filterRoutes(
    departmentRoutes,
    ['doctor'],
    ['read:opd', 'read:billing'],
    ['OPD'], // User works in OPD
    [],
    'OPD', // Currently selected OPD
    null
  );

  console.log('OPD doctor routes:', opdDoctorRoutes.map((r) => r.path));
  // Output: ['/opd/dashboard', '/billing']

  // User with access to both OPD and IPD, currently in IPD
  const multiDeptDoctorRoutes = filterRoutes(
    departmentRoutes,
    ['doctor'],
    ['read:opd', 'read:ipd'],
    ['OPD', 'IPD'], // User works in both
    [],
    'IPD', // Currently selected IPD
    null
  );

  console.log('Multi-dept doctor routes (IPD selected):', multiDeptDoctorRoutes.map((r) => r.path));
  // Output: ['/ipd/dashboard']

  return null;
}

// ============================================================================
// EXAMPLE 4: Nested Routes with Hierarchical Filtering
// ============================================================================

/**
 * Nested routes with different access levels for sub-routes
 */
export function Example4_NestedRoutes() {
  const nestedRoutes: RouteConfig[] = [
    {
      name: 'Patients',
      path: '/patients',
      roles: ['doctor', 'nurse'],
      permissions: ['read:patients'],
      belongs: 'clinical',
      children: [
        {
          name: 'Patient List',
          path: 'list',
          permissions: ['read:patients'],
        },
        {
          name: 'Create Patient',
          path: 'create',
          permissions: ['write:patients'], // More restrictive
        },
        {
          name: 'Edit Patient',
          path: ':id/edit',
          permissions: ['write:patients'],
        },
        {
          name: 'Delete Patient',
          path: ':id/delete',
          permissions: ['delete:patients'], // Most restrictive
        },
      ],
    },
  ];

  // Nurse: read-only access
  const nurseRoutes = filterRoutes(
    nestedRoutes,
    ['nurse'],
    ['read:patients'], // Only read permission
    [],
    [],
    null,
    null
  );

  // Nurse sees parent and only 'list' child
  console.log('Nurse routes:', nurseRoutes[0]?.children?.map((c) => c.path));
  // Output: ['list']

  // Doctor: full access
  const doctorRoutes = filterRoutes(
    nestedRoutes,
    ['doctor'],
    ['read:patients', 'write:patients', 'delete:patients'],
    [],
    [],
    null,
    null
  );

  // Doctor sees all children
  console.log('Doctor routes:', doctorRoutes[0]?.children?.map((c) => c.path));
  // Output: ['list', 'create', ':id/edit', ':id/delete']

  return null;
}

// ============================================================================
// EXAMPLE 5: Multi-Role User
// ============================================================================

/**
 * User with multiple roles sees all relevant routes
 */
export function Example5_MultiRoleUser() {
  const allRoutes: RouteConfig[] = [
    {
      name: 'OPD',
      path: '/opd',
      roles: ['doctor'],
      permissions: ['read:opd'],
      belongs: 'clinical',
    },
    {
      name: 'Nursing',
      path: '/nursing',
      roles: ['nurse'],
      permissions: ['read:nursing'],
      belongs: 'clinical',
    },
    {
      name: 'Billing',
      path: '/billing',
      roles: ['billing_officer'],
      permissions: ['read:billing'],
      belongs: 'ops',
    },
    {
      name: 'Reports',
      path: '/reports',
      roles: ['admin'], // Accessible to admins
      permissions: ['read:reports'],
      belongs: 'admin',
    },
  ];

  // User is both doctor and billing officer
  const multiRoleRoutes = filterRoutes(
    allRoutes,
    ['doctor', 'billing_officer'], // Multiple roles
    ['read:opd', 'read:billing'],
    [],
    [],
    null,
    null
  );

  console.log('Multi-role user routes:', multiRoleRoutes.map((r) => r.path));
  // Output: ['/opd', '/billing'] (sees OPD and Billing, not Nursing or Reports)

  return null;
}

// ============================================================================
// EXAMPLE 6: Layout Organization
// ============================================================================

/**
 * Grouping filtered routes by layout type
 */
export function Example6_LayoutOrganization() {
  const allRoutes: RouteConfig[] = [
    {
      name: 'OPD',
      path: '/opd',
      roles: ['doctor'],
      permissions: ['read:opd'],
      belongs: 'clinical',
    },
    {
      name: 'IPD',
      path: '/ipd',
      roles: ['doctor'],
      permissions: ['read:ipd'],
      belongs: 'clinical',
    },
    {
      name: 'Billing',
      path: '/billing',
      roles: ['billing_officer'],
      permissions: ['read:billing'],
      belongs: 'ops',
    },
    {
      name: 'Settings',
      path: '/settings',
      // No specific layout
    },
  ];

  // Filter for doctor
  const filteredRoutes = filterRoutes(
    allRoutes,
    ['doctor'],
    ['read:opd', 'read:ipd'],
    [],
    [],
    null,
    null
  );

  // Group by layout
  const grouped = groupRoutesByLayout(filteredRoutes);

  console.log('Clinical routes:', grouped.clinical.map((r) => r.path));
  // Output: ['/opd', '/ipd']

  console.log('Operational routes:', grouped.ops.map((r) => r.path));
  // Output: []

  console.log('Root routes:', grouped.root.map((r) => r.path));
  // Output: ['/settings']

  // Show layout grouping info (non-JSX)
  const hasClirical = grouped.clinical.length > 0;
  const hasOps = grouped.ops.length > 0;
  const hasRoot = grouped.root.length > 0;

  console.log('Layout info:', { hasClirical, hasOps, hasRoot });

  return null;
}

// ============================================================================
// EXAMPLE 7: Dynamic Department Selection
// ============================================================================

/**
 * User can switch between departments and see different routes
 */
export function Example7_DynamicDepartmentSelection() {
  const departmentRoutes: RouteConfig[] = [
    {
      name: 'OPD Patients',
      path: '/patients',
      departments: ['OPD'],
      roles: ['doctor'],
    },
    {
      name: 'IPD Patients',
      path: '/patients',
      departments: ['IPD'],
      roles: ['doctor'],
    },
    {
      name: 'Emergency Triage',
      path: '/triage',
      departments: ['Emergency'],
      roles: ['nurse'],
    },
  ];

  // User can access all departments
  const userDepartments = ['OPD', 'IPD', 'Emergency'];

  // Initially in OPD
  const opdRoutes = filterRoutes(
    departmentRoutes,
    ['doctor', 'nurse'],
    [],
    userDepartments,
    [],
    'OPD', // Selected department
    null
  );

  console.log('In OPD:', opdRoutes.map((r) => r.path));
  // Output: ['/patients'] (OPD version)

  // Switch to IPD
  const ipdRoutes = filterRoutes(
    departmentRoutes,
    ['doctor', 'nurse'],
    [],
    userDepartments,
    [],
    'IPD', // Selected department changed
    null
  );

  console.log('In IPD:', ipdRoutes.map((r) => r.path));
  // Output: ['/patients'] (IPD version)

  // Switch to Emergency
  const emergencyRoutes = filterRoutes(
    departmentRoutes,
    ['doctor', 'nurse'],
    [],
    userDepartments,
    [],
    'Emergency', // Selected department changed
    null
  );

  console.log('In Emergency:', emergencyRoutes.map((r) => r.path));
  // Output: ['/triage']

  return null;
}

// ============================================================================
// EXAMPLE 8: Complex Real-World Scenario
// ============================================================================

/**
 * Complete healthcare system with multiple roles, permissions, and departments
 */
export function Example8_ComplexRealWorldScenario() {
  const complexRoutes: RouteConfig[] = [
    {
      name: 'OPD',
      path: '/opd',
      roles: ['doctor', 'nurse'],
      permissions: ['read:opd'],
      departments: ['OPD'],
      belongs: 'clinical',
      children: [
        {
          name: 'Patients',
          path: 'patients',
          permissions: ['read:patients'],
        },
        {
          name: 'Create Appointment',
          path: 'appointments/create',
          permissions: ['write:appointments'],
        },
      ],
    },
    {
      name: 'IPD',
      path: '/ipd',
      roles: ['doctor'],
      permissions: ['read:ipd'],
      departments: ['IPD'],
      belongs: 'clinical',
    },
    {
      name: 'Pharmacy',
      path: '/pharmacy',
      roles: ['pharmacist'],
      permissions: ['read:pharmacy'],
      departments: ['OPD', 'IPD'],
      belongs: 'clinical',
    },
    {
      name: 'Billing',
      path: '/billing',
      roles: ['billing_officer', 'admin'],
      permissions: ['read:billing'],
      departments: ['OPD', 'IPD', 'Emergency'],
      belongs: 'ops',
    },
    {
      name: 'Admin',
      path: '/admin',
      roles: ['admin'],
      permissions: ['write:admin'],
      belongs: 'admin',
      children: [
        {
          name: 'Users',
          path: 'users',
        },
        {
          name: 'Roles',
          path: 'roles',
        },
      ],
    },
  ];

  // Scenario 1: Senior OPD Doctor in OPD
  const seniorOpdDoctorRoutes = filterRoutes(
    complexRoutes,
    ['doctor'],
    ['read:opd', 'read:patients', 'write:appointments'],
    ['OPD'],
    [],
    'OPD',
    null
  );

  console.log('Senior OPD Doctor sees:');
  seniorOpdDoctorRoutes.forEach((r) => {
    console.log(`  - ${r.name} (${r.path})`);
    r.children?.forEach((c) => {
      console.log(`    - ${c.name} (${c.path})`);
    });
  });
  // Output:
  // - OPD (/opd)
  //   - Patients (patients)
  //   - Create Appointment (appointments/create)

  // Scenario 2: Pharmacist in IPD (cross-department)
  const pharmacistRoutes = filterRoutes(
    complexRoutes,
    ['pharmacist'],
    ['read:pharmacy'],
    ['OPD', 'IPD'],
    [],
    'IPD',
    null
  );

  console.log('\nPharmacist sees:');
  pharmacistRoutes.forEach((r) => {
    console.log(`  - ${r.name} (${r.path})`);
  });
  // Output:
  // - Pharmacy (/pharmacy)

  // Scenario 3: Admin (sees everything)
  const adminRoutes = filterRoutes(
    complexRoutes,
    ['admin'],
    ['write:admin', 'read:billing'],
    ['OPD', 'IPD', 'Emergency'],
    [],
    null,
    null
  );

  console.log('\nAdmin sees:');
  adminRoutes.forEach((r) => {
    console.log(`  - ${r.name} (${r.path})`);
    r.children?.forEach((c) => {
      console.log(`    - ${c.name} (${c.path})`);
    });
  });
  // Output:
  // - Billing (/billing)
  // - Admin (/admin)
  //   - Users (users)
  //   - Roles (roles)

  return null;
}
