/**
 * @xo-knee/types
 * 
 * Shared TypeScript type definitions for Healthcare ERP
 * 
 * Contains:
 * - Common types (IProfile, IUser, IRole, etc.)
 * - Module/MFE types (IModule, IModuleConfig, etc.)
 * - Navigation types (IRoute, IBreadcrumb, etc.)
 * - Auth types (IAuthContext, IAuthToken, etc.)
 * - Domain types (IPatient, IAppointment, IDepartment, etc.)
 */

// Common types
export interface IProfile {
  id: string;
  name: string;
  email: string;
  department: string;
  roles: string[];
  permissions: string[];
  entitlements: {
    departments: string[];
    modules: string[];
  };
}

export interface IUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  department?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

export interface IRole {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPermission {
  id: string;
  name: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'execute';
  description?: string;
}

// Module/MFE types
export interface IModule {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  icon?: string;
  category: string;
  version: string;
  enabled: boolean;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  config?: Record<string, any>;
}

export interface IModuleConfig {
  modules: IModule[];
  categories: string[];
  defaultModule?: string;
}

// Navigation types
export interface IRoute {
  id: string;
  path: string;
  name: string;
  icon?: string;
  label?: string;
  component?: string;
  children?: IRoute[];
  requiredRoles?: string[];
  requiredPermissions?: string[];
  meta?: Record<string, any>;
}

export interface IBreadcrumb {
  label: string;
  path: string;
  current?: boolean;
}

// Auth types
export interface IAuthContext {
  isAuthenticated: boolean;
  user?: IUser;
  token?: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  error?: string;
}

export interface IAuthToken {
  access: string;
  refresh?: string;
  expiresIn: number;
  tokenType?: string;
}

// Domain types - Healthcare
export interface IPatient {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  dateOfBirth: Date;
  gender: 'M' | 'F' | 'O';
  department: string;
  status: 'active' | 'inactive' | 'deceased';
  createdAt: Date;
  updatedAt: Date;
}

export interface IAppointment {
  id: string;
  patientId: string;
  departmentId: string;
  staffId: string;
  startTime: Date;
  endTime: Date;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDepartment {
  id: string;
  name: string;
  description?: string;
  headId?: string;
  location?: string;
  phone?: string;
  email?: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface INetwork {
  id: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  headquarters?: boolean;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface IMedicalRecord {
  id: string;
  patientId: string;
  type: 'diagnosis' | 'prescription' | 'lab-result' | 'imaging' | 'note';
  title: string;
  description?: string;
  data: Record<string, any>;
  recordedBy: string;
  recordedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Pagination types
export interface IPaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, any>;
}

export interface IPaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Error types
export interface IError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
}

export interface IValidationError extends IError {
  fields: Record<string, string>;
}

// Response types
export interface IApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: IError;
  timestamp: Date;
}

export interface IMutationResponse<T = any> extends IApiResponse<T> {
  id?: string;
  changes?: Record<string, any>;
}

// Re-export all type definitions
export * from './types/common.types';
export * from './types/navigation.types';
export * from './types/module.types';
export * from './types/auth.types';
export * from './types/role.types';
export * from './types/core.types';

