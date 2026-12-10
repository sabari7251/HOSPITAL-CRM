/**
 * @xo-knee/constants
 * 
 * Shared constants and enums for Healthcare ERP
 * 
 * Contains:
 * - HTTP status codes and error codes
 * - Role and permission constants
 * - Healthcare domain constants (genders, statuses, etc.)
 * - Feature flags and configuration
 * - API endpoints and versioning
 * - Time/date constants
 * - Cache durations
 * - Pagination defaults
 */

// ============================================================================
// HTTP & API CONSTANTS
// ============================================================================

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

export const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  AUTH_FAILED: 'AUTH_FAILED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export const API_VERSIONS = {
  V1: 'v1',
  V2: 'v2',
  LATEST: 'v1',
} as const;

// ============================================================================
// ROLE & PERMISSION CONSTANTS
// ============================================================================

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  TENANT_ADMIN: 'tenant_admin',
  MODULE_ADMIN: 'module_admin',
  DEPARTMENT_HEAD: 'department_head',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  STAFF: 'staff',
  PATIENT: 'patient',
} as const;

export const PERMISSIONS = {
  // Global
  ADMIN: 'admin:*',
  
  // Patients
  PATIENTS_VIEW: 'patients:view',
  PATIENTS_CREATE: 'patients:create',
  PATIENTS_UPDATE: 'patients:update',
  PATIENTS_DELETE: 'patients:delete',
  
  // Appointments
  APPOINTMENTS_VIEW: 'appointments:view',
  APPOINTMENTS_CREATE: 'appointments:create',
  APPOINTMENTS_UPDATE: 'appointments:update',
  APPOINTMENTS_CANCEL: 'appointments:cancel',
  
  // Medical records
  RECORDS_VIEW: 'records:view',
  RECORDS_CREATE: 'records:create',
  RECORDS_UPDATE: 'records:update',
  RECORDS_DELETE: 'records:delete',
  
  // Billing
  BILLING_VIEW: 'billing:view',
  BILLING_MANAGE: 'billing:manage',
  BILLING_APPROVE: 'billing:approve',
  
  // Reports
  REPORTS_VIEW: 'reports:view',
  REPORTS_GENERATE: 'reports:generate',
  REPORTS_EXPORT: 'reports:export',
  
  // Administration
  USERS_MANAGE: 'users:manage',
  DEPARTMENTS_MANAGE: 'departments:manage',
  ROLES_MANAGE: 'roles:manage',
} as const;

// ============================================================================
// HEALTHCARE DOMAIN CONSTANTS
// ============================================================================

export const GENDER = {
  MALE: 'M',
  FEMALE: 'F',
  OTHER: 'O',
} as const;

export const PATIENT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  DECEASED: 'deceased',
  SUSPENDED: 'suspended',
} as const;

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
} as const;

export const PRESCRIPTION_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
} as const;

export const DOCUMENT_TYPES = {
  MEDICAL_RECORD: 'medical_record',
  PRESCRIPTION: 'prescription',
  LAB_RESULT: 'lab_result',
  IMAGING_STUDY: 'imaging_study',
  INVOICE: 'invoice',
  REPORT: 'report',
} as const;

export const DEPARTMENTS = {
  OPD: 'OPD', // Out-Patient Department
  IPD: 'IPD', // In-Patient Department
  ICU: 'ICU', // Intensive Care Unit
  ER: 'ER',   // Emergency Room
  PACS: 'PACS', // Picture Archiving and Communication System
  LIMS: 'LIMS', // Laboratory Information Management System
  PHARMACY: 'PHARMACY',
  RADIOLOGY: 'RADIOLOGY',
  CARDIOLOGY: 'CARDIOLOGY',
  NEUROLOGY: 'NEUROLOGY',
} as const;

// ============================================================================
// TIME & CACHE CONSTANTS
// ============================================================================

export const CACHE_DURATION = {
  SHORT: 5 * 60 * 1000,           // 5 minutes
  MEDIUM: 15 * 60 * 1000,         // 15 minutes
  LONG: 60 * 60 * 1000,           // 1 hour
  VERY_LONG: 24 * 60 * 60 * 1000, // 24 hours
} as const;

export const REQUEST_TIMEOUT = {
  SHORT: 5000,      // 5 seconds
  DEFAULT: 30000,   // 30 seconds
  LONG: 60000,      // 1 minute
  VERY_LONG: 120000, // 2 minutes
} as const;

export const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  INITIAL_DELAY_MS: 1000,
  MAX_DELAY_MS: 30000,
} as const;

// ============================================================================
// PAGINATION CONSTANTS
// ============================================================================

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  MAX_PAGE_SIZE: 100,
  PAGE_SIZE_OPTIONS: [5, 10, 25, 50, 100],
} as const;

// ============================================================================
// DATE CONSTANTS
// ============================================================================

export const DATE_FORMAT = {
  ISO: 'YYYY-MM-DD',
  DISPLAY: 'DD-MM-YYYY',
  TIME: 'HH:mm:ss',
  DATETIME: 'YYYY-MM-DD HH:mm:ss',
} as const;

export const TIME_UNITS = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
} as const;

// ============================================================================
// FEATURE FLAGS
// ============================================================================

export const FEATURE_FLAGS = {
  BETA_FEATURES: 'beta_features',
  ADVANCED_SCHEDULING: 'advanced_scheduling',
  TELEMEDICINE: 'telemedicine',
  PATIENT_PORTAL: 'patient_portal',
  ANALYTICS_DASHBOARD: 'analytics_dashboard',
  AUDIT_LOGGING: 'audit_logging',
} as const;

// ============================================================================
// VALIDATION CONSTANTS
// ============================================================================

export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^\+?[\d\s\-()]{10,}$/,
  POSTCODE_REGEX: /^\d{5}(-\d{4})?$/,
  PASSWORD_MIN_LENGTH: 8,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
} as const;

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export const NOTIFICATION_TYPE = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
} as const;

export const NOTIFICATION_DURATION = {
  SHORT: 3000,
  DEFAULT: 5000,
  LONG: 10000,
  PERSISTENT: 0,
} as const;
