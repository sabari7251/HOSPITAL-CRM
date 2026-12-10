/**
 * Generic UI-layer types reused across MFEs for tables, async state,
 * and paginated lists. These are intentionally decoupled from any
 * backend/domain model — see development-plan.md section 8
 * (Flexible Props and Types).
 */
export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}
export interface PageRequest {
    page?: number;
    pageSize?: number;
    search?: string;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
    /** Free-form filters; each module defines its own filter shape. */
    filters?: Record<string, unknown>;
}
/** Status color/label pairing used by <StatusBadge />. Never rely on color alone. */
export type StatusTone = 'default' | 'success' | 'warning' | 'error' | 'info';
export interface StatusDescriptor {
    label: string;
    tone: StatusTone;
}
//# sourceMappingURL=common.d.ts.map