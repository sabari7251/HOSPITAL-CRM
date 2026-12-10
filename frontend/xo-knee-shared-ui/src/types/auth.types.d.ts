/**
 * Authentication Type Definitions
 * Shared auth types for all MFEs
 */
/**
 * User profile
 */
export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role: UserRole;
    permissions: Permission[];
    createdAt: string;
    updatedAt: string;
}
/**
 * User roles in the system
 */
export declare enum UserRole {
    ADMIN = "admin",
    MANAGER = "manager",
    DOCTOR = "doctor",
    NURSE = "nurse",
    STAFF = "staff",
    PATIENT = "patient",
    GUEST = "guest"
}
/**
 * Permission types
 */
export declare enum Permission {
    VIEW_PATIENTS = "view_patients",
    CREATE_PATIENT = "create_patient",
    EDIT_PATIENT = "edit_patient",
    DELETE_PATIENT = "delete_patient",
    VIEW_APPOINTMENTS = "view_appointments",
    CREATE_APPOINTMENT = "create_appointment",
    VIEW_INVOICES = "view_invoices",
    CREATE_INVOICE = "create_invoice",
    EDIT_INVOICE = "edit_invoice",
    PROCESS_PAYMENT = "process_payment",
    MANAGE_USERS = "manage_users",
    MANAGE_ROLES = "manage_roles",
    MANAGE_MODULES = "manage_modules",
    SYSTEM_SETTINGS = "system_settings"
}
/**
 * Login credentials
 */
export interface LoginCredentials {
    email: string;
    password: string;
    rememberMe?: boolean;
}
/**
 * Login response
 */
export interface LoginResponse {
    user: User;
    token: string;
    refreshToken?: string;
    expiresIn: number;
}
/**
 * Auth state
 */
export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error?: string;
}
/**
 * Auth context value
 */
export interface AuthContextValue extends AuthState {
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
    refresh: () => Promise<void>;
    hasPermission: (permission: Permission | Permission[]) => boolean;
    hasRole: (role: UserRole | UserRole[]) => boolean;
}
//# sourceMappingURL=auth.types.d.ts.map