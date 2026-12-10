/**
 * Common Type Definitions
 * Shared types used across the entire application
 */
/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: ApiError;
    timestamp: string;
}
/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasMore: boolean;
}
/**
 * API Error
 */
export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}
/**
 * Table column configuration
 */
export interface TableColumn<T> {
    key: keyof T;
    label: string;
    width?: string | number;
    sortable?: boolean;
    filterable?: boolean;
    render?: (value: unknown, record: T) => React.ReactNode;
    align?: 'left' | 'center' | 'right';
}
/**
 * Table state
 */
export interface TableState {
    page: number;
    pageSize: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    filters?: Record<string, unknown>;
    search?: string;
}
/**
 * Notification/Alert
 */
export interface Notification {
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
    title?: string;
    duration?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
}
/**
 * Modal/Dialog state
 */
export interface DialogState {
    open: boolean;
    title?: string;
    content?: React.ReactNode;
    actions?: DialogAction[];
}
/**
 * Dialog action
 */
export interface DialogAction {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
}
/**
 * Form field definition
 */
export interface FormField {
    name: string;
    label: string;
    type: 'text' | 'email' | 'password' | 'number' | 'select' | 'checkbox' | 'date' | 'textarea';
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    options?: Array<{
        label: string;
        value: string | number;
    }>;
    validation?: {
        pattern?: RegExp;
        minLength?: number;
        maxLength?: number;
        custom?: (value: unknown) => boolean | string;
    };
}
/**
 * Form state
 */
export interface FormState<T> {
    values: T;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    isSubmitting: boolean;
}
/**
 * Sort order
 */
export type SortOrder = 'asc' | 'desc' | null;
/**
 * Status type
 */
export type Status = 'idle' | 'pending' | 'success' | 'error';
/**
 * Async state
 */
export interface AsyncState<T> {
    status: Status;
    data?: T;
    error?: string;
}
/**
 * Date range
 */
export interface DateRange {
    start: Date;
    end: Date;
}
/**
 * Time range
 */
export interface TimeRange {
    start: string;
    end: string;
}
/**
 * User Profile
 */
export interface UserProfile {
    id: string;
    name: string;
    email?: string;
    organization?: string;
    organizationId?: string;
    role?: string;
    roleType?: string;
    avatar?: string;
    permissions?: string[];
    moduleId?: string;
    lastLogin?: string;
    status?: 'active' | 'inactive' | 'pending';
    [key: string]: unknown;
}
/**
 * Module Statistics
 */
export interface ModuleStats {
    totalModules: number;
    activeCategories: number;
    userPermissions: string[];
}
//# sourceMappingURL=common.types.d.ts.map