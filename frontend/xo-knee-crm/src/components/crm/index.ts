/**
 * CRM shell — the world-class, Zoho-grade component kit shared by every CRM
 * page. Import from '../components/crm'.
 */
export * from './tokens';
export * from './primitives';
export { CrmDataGrid } from './CrmDataGrid';
export type { CrmColumn, RowAction, BulkAction, CrmDataGridProps } from './CrmDataGrid';
export { KpiHeader } from './KpiHeader';
export type { Kpi, KpiHeaderProps } from './KpiHeader';
export { FilterToolbar } from './FilterToolbar';
export type { ToolbarTab, FilterToolbarProps } from './FilterToolbar';
export { RecordDetail } from './RecordDetail';
export type { RecordTab, RecordDetailProps, OverflowAction } from './RecordDetail';
export { IdentityPanel } from './IdentityPanel';
export type { IdentityField, IdentityBlock, IdentityPanelProps } from './IdentityPanel';
export { Timeline, NotesFeed, relativeTime } from './Timeline';
export type { TimelineEvent, TimelineEventType, NoteItem, NotesFeedProps } from './Timeline';
