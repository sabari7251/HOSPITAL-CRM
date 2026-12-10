/**
 * Admin Types
 * 
 * Defines admin user structures and related types
 */

export type AdminRole = 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'MODULE_ADMIN';

export interface AdminModuleAccess {
  moduleId: string;
  moduleName: string;
  hasAccess: boolean;
  canManage: boolean;
  /**
   * Fine-grained capabilities granted within this module (view/create/edit/
   * delete/export). For a MODULE_ADMIN these are all granted (locked). For a
   * MODULE_USER only the capabilities the admin ticked are granted.
   */
  capabilities?: string[];
  assignedAt?: Date;
}

export interface Admin {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: AdminRole;
  status: 'active' | 'inactive' | 'suspended';

  // HR-sourced profile (single source of truth). employeeCode links the auth
  // credential to the HR employee; department/designation are resolved from HR
  // on the detail view. Absent for platform users (tenant admins).
  employeeCode?: string;
  department?: string;
  designation?: string;
  branchId?: string;
  branchName?: string;

  // Organization/Tenant info
  tenantId?: string;
  tenantName?: string;
  
  // Module access
  moduleAccess: AdminModuleAccess[];
  
  // Permissions
  canCreateAdmins?: boolean;
  canManageUsers?: boolean;
  canManageModules?: boolean;
  canViewReports?: boolean;
  
  // Audit
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  lastLogin?: Date;
}

export interface CreateAdminRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: AdminRole;
  tenantId?: string;
  /** Branch (billing location) this user works under. */
  branchId?: string;
  status?: 'active' | 'inactive' | 'suspended';
  /**
   * Link to an existing HR employee (operations-service). When present, this is
   * a "grant access to an existing employee" request — identity (name, email,
   * branch) comes from HR, this call only provisions the login + roles.
   */
  employeeCode?: string;
  moduleAccess: AdminModuleAccess[];
  permissions?: {
    canCreateAdmins?: boolean;
    canManageUsers?: boolean;
    canManageModules?: boolean;
    canViewReports?: boolean;
  };
}

/**
 * Form data payload for creating or editing an admin
 */
export type AdminFormData = CreateAdminRequest;

/**
 * HR employee details returned by the employee-lookup-by-code endpoint. Used to
 * show a read-only identity in the grant-access flow before provisioning a
 * login. Identity lives in HR (operations-service); this is the single source
 * of truth for name/email/branch.
 */
export interface EmployeeLookup {
  id?: string;
  employeeCode: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  department?: string;
  departmentName?: string;
  designation?: string;
  branchId?: string;
  branchName?: string;
  userId?: string;
  status?: string;
}

export interface UpdateAdminRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  status?: 'active' | 'inactive' | 'suspended';
  moduleAccess?: AdminModuleAccess[];
  permissions?: {
    canCreateAdmins?: boolean;
    canManageUsers?: boolean;
    canManageModules?: boolean;
    canViewReports?: boolean;
  };
}

export interface AdminListResponse {
  admins: Admin[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Module {
  id: string;
  code: string;
  name: string;
  description?: string;
  icon?: string;
  version?: string;
  enabled: boolean;
}

export interface AdminContext {
  selectedAdmin?: Admin;
  editingAdmin?: Admin;
  admins: Admin[];
  loading: boolean;
  error?: string;
}
