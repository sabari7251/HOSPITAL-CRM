export { Logo } from './Logo';
export type { LogoProps } from './Logo';

export { UserAvatar } from './UserAvatar';
export type { UserAvatarProps } from './UserAvatar';

export { StatusBadge } from './StatusBadge';
export type { StatusBadgeProps } from './StatusBadge';

export { PriorityAlertChip } from './PriorityAlertChip';
export type { PriorityAlertChipProps } from './PriorityAlertChip';

export { LiveSyncChip } from './LiveSyncChip';
export type { LiveSyncChipProps } from './LiveSyncChip';

export { HealthcarePill } from './HealthcarePill';
export type {
  HealthcarePillProps,
  HealthcarePillTone,
  HealthcarePillSize,
} from './HealthcarePill';

export { PatientBanner } from './PatientBanner';
export type { PatientBannerProps, PatientBannerMetadataItem } from './PatientBanner';

export { MetricSummaryCard } from './MetricSummaryCard';
export type { MetricSummaryCardProps } from './MetricSummaryCard';


export { PageHeader } from './PageHeader';
export type { PageHeaderProps } from './PageHeader';

export { StatCard } from './StatCard';
export type { StatCardProps } from './StatCard';

export { DataTable } from './DataTable';
export type { DataTableProps, DataTableColumn } from './DataTable';

export { TableActions } from './TableActions';
export type { TableActionsProps, TableActionsVariant } from './TableActions';

export {
  DynamicTable,
} from './DynamicTable';

export type {
  DynamicField,
  DynamicRow,
} from './DynamicTable';

export { SearchBar } from './SearchBar';
export type { SearchBarProps } from './SearchBar';
export { SelectField } from './SelectField';
export type { SelectFieldProps, SelectOption } from './SelectField';
export { Button } from './Button';
export type { ButtonProps } from './Button';

export { FilterBar } from './FilterBar';
export type { FilterBarProps } from './FilterBar';

export { EmptyState } from './EmptyState';
export type { EmptyStateProps } from './EmptyState';

export { LoadingState } from './LoadingState';
export type { LoadingStateProps } from './LoadingState';

export { ErrorState } from './ErrorState';
export type { ErrorStateProps } from './ErrorState';

export {
  ErrorBoundary,
  ErrorFallback,
  withErrorBoundary,
} from './ErrorBoundary';
export type { ErrorFallbackProps } from './ErrorBoundary';

export { ModuleCard } from './ModuleCard';
export type { ModuleCardProps } from './ModuleCard';

export { HealthcareSidebar } from './HealthcareSidebar';
export type { HealthcareSidebarProps } from './HealthcareSidebar';

export { DynamicHealthcareSidebar } from './DynamicHealthcareSidebar';
export type { DynamicHealthcareSidebarProps } from './DynamicHealthcareSidebar';

export { Iconify, type IconifyProps } from './Iconify';

export { DashboardHeader } from './DashboardHeader';
export type { DashboardHeaderProps } from './DashboardHeader';

export { ModuleGridCard } from './ModuleGridCard';
export type { ModuleGridCardProps, ModuleGridCardData } from './ModuleGridCard';

export { ModuleGrid } from './ModuleGrid';
export type { ModuleGridProps } from './ModuleGrid';

export { DashboardPage } from './DashboardPage';
export type { DashboardPageProps } from './DashboardPage';

// Icon Library
export * from './icons';
export {
  MODULE_ICONS,
  getModuleIcon,
  getModuleSecondaryIcons,
  getNavIcon,
} from './icons/module-icons';

// Charts (ApexCharts wrapper + theme-aware options + presets)
export {
  Chart, useChart, type ChartProps, type ChartType,
  XoStatCard, type XoStatCardProps,
  XoChartCard, type XoChartCardProps,
  XoDonut, type XoDatum,
  XoRadial, XoTrendArea, XoBar, type XoTone,
} from './Chart';

// Performance Dashboard
export { PerformanceDashboard, type PerformanceDashboardProps } from './PerformanceDashboard';

// Security & Governance UI
export {
  AuditDashboard,
  ConsentForm, type ConsentFormProps,
  ConsentUI, ConsentStatusBadge, type ConsentUIProps,
  MaskedField, useMaskedField, MaskedPatientName, MaskedPatientInfo, type MaskedFieldProps,
} from './Security';

// Theme UI
export { ThemeSwitcher } from './Theme';

// Finance & ERP UI
export {
  ErpStatCard,
  ErpStatCard as FinanceStatCard,
  type ErpStatCardProps,
  type ErpStatCardProps as FinanceStatCardProps,
  type ErpStatCardTrend,
  type ErpStatCardTrend as FinanceStatCardTrend,
  type ErpStatCardVariant,
} from './ErpStatCard';

export {
  ErpDetailCard,
  type ErpDetailCardProps,
  type ErpDetailSummaryItem,
  type ErpDetailLineItem,
  type ErpDetailMetaItem,
} from './ErpDetailCard';

export {
  ErpActionButton,
  type ErpActionButtonProps,
  type ErpActionType,
  type ErpActionSize,
  type ErpActionVariant,
  type ErpActionTone,
} from './ErpActionButton';



