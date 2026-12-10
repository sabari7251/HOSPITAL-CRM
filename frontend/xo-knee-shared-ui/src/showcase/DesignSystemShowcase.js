import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Box, Container, Typography, Stack, Paper, Grid, Chip, Divider, } from '@mui/material';
import { Button, StatusBadge, UserAvatar, StatCard, DataTable, SearchBar, SelectField, FilterBar, LoadingState, EmptyState, ErrorState, ErrorFallback, PageHeader, DashboardHeader, ModuleCard, ModuleGrid, TableActions, Chart, Logo, } from '../components';
import { Plus, Download, RefreshCw, Trash2, Activity, Users, CheckCircle, Zap, } from 'lucide-react';
export function DesignSystemShowcase() {
    const [loading, setLoading] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [selectValue, setSelectValue] = useState('active');
    const [currentSort, setCurrentSort] = useState('asc');
    const [filterSearch, setFilterSearch] = useState('');
    // Sample data for DataTable
    const sampleColumns = [
        { key: 'id', header: 'Patient ID' },
        { key: 'name', header: 'Patient Name' },
        { key: 'procedure', header: 'Procedure' },
        {
            key: 'status',
            header: 'Status',
            render: (row) => (_jsx(StatusBadge, { label: row.statusLabel, tone: row.tone })),
        },
        {
            key: 'actions',
            header: 'Actions (Varieties)',
            render: (row) => (_jsx(TableActions, { variant: row.actionVariant, onView: () => alert(`Viewing record: ${row.name}`), onEdit: () => alert(`Editing record: ${row.name}`), onDelete: () => alert(`Deleting record: ${row.name}`) })),
        },
    ];
    const sampleRows = [
        {
            id: 'P-1001',
            name: 'Eleanor Vance',
            procedure: 'Total Knee Arthroplasty (TKA)',
            statusLabel: 'Completed',
            tone: 'success',
            actionVariant: 'icons',
        },
        {
            id: 'P-1002',
            name: 'Marcus Brody',
            procedure: 'Unicompartmental Knee (UKA)',
            statusLabel: 'Scheduled',
            tone: 'info',
            actionVariant: 'outlined',
        },
        {
            id: 'P-1003',
            name: 'Sophia Sterling',
            procedure: 'Knee Revision Surgery',
            statusLabel: 'Action Required',
            tone: 'warning',
            actionVariant: 'menu',
        },
        {
            id: 'P-1004',
            name: 'David Miller',
            procedure: 'ACL Reconstruction',
            statusLabel: 'Cancelled',
            tone: 'error',
            actionVariant: 'grouped',
        },
    ];
    // Sample module data
    const sampleModuleInfo = {
        id: 'opd',
        code: 'OPD',
        title: 'Outpatient Department',
        description: 'Manage clinical consults, triage, KOOS scores, and patient queues.',
        icon: 'Stethoscope',
        color: '#0284c7',
        basePath: '/opd',
        enabled: true,
    };
    const sampleGridModules = [
        {
            id: 'opd',
            code: 'OPD',
            title: 'Outpatient Department',
            description: 'Patient consultations, triage, and physical exam workflow.',
            iconName: 'Stethoscope',
            iconBg: 'rgba(2, 132, 199, 0.12)',
            iconColor: '#0284c7',
        },
        {
            id: 'crm',
            code: 'CRM',
            title: 'Homepage CRM',
            description: 'Leads management, patient engagement, and follow-up schedules.',
            iconName: 'UsersRound',
            iconBg: 'rgba(16, 185, 129, 0.12)',
            iconColor: '#10b981',
        },
        {
            id: 'analytics',
            code: 'ANALYTICS',
            title: 'Reports & Analytics',
            description: 'Surgical outcome analytics, KOOS progression, and revenue KPIs.',
            iconName: 'BarChart3',
            iconBg: 'rgba(139, 92, 246, 0.12)',
            iconColor: '#8b5cf6',
        },
        {
            id: 'communication',
            code: 'COMM',
            title: 'Communication Hub',
            description: 'WhatsApp automated alerts, SMS notifications, and patient chat.',
            iconName: 'MessageSquare',
            iconBg: 'rgba(245, 158, 11, 0.12)',
            iconColor: '#f59e0b',
        },
    ];
    // Sample chart configurations
    const lineChartOptions = {
        chart: { toolbar: { show: false }, zoom: { enabled: false }, fontFamily: 'Inter, sans-serif' },
        stroke: { curve: 'smooth', width: 3 },
        colors: ['#0284c7', '#16a34a'],
        xaxis: { categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] },
        dataLabels: { enabled: false },
        grid: { borderColor: 'rgba(0,0,0,0.06)' },
    };
    const lineChartSeries = [
        { name: 'TKA Surgeries', data: [31, 40, 28, 51, 42, 109] },
        { name: 'UKA Surgeries', data: [11, 32, 45, 32, 34, 52] },
    ];
    const donutOptions = {
        labels: ['TKA', 'UKA', 'ACL Revision', 'Patellofemoral'],
        colors: ['#0f172a', '#0284c7', '#eab308', '#ef4444'],
        legend: { position: 'bottom' },
        dataLabels: { enabled: true },
    };
    const donutSeries = [44, 25, 19, 12];
    return (_jsx(Box, { sx: { minHeight: '100vh', backgroundColor: 'var(--surface-background, #f8fafc)', py: 4 }, children: _jsxs(Container, { maxWidth: "xl", children: [_jsx(Paper, { sx: {
                        p: 4,
                        mb: 4,
                        borderRadius: 'var(--radius-lg, 12px)',
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0369a1 100%)',
                        color: '#fff',
                        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
                    }, children: _jsxs(Stack, { direction: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, children: [_jsxs(Stack, { spacing: 1, children: [_jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(Logo, {}), _jsx(Chip, { label: "All-in-One Component Catalog", color: "primary", size: "small", sx: { fontWeight: 700 } }), _jsx(Chip, { label: "24 Components & Layouts", color: "secondary", size: "small" })] }), _jsx(Typography, { variant: "h4", fontWeight: 700, children: "XO-Knees Design System & Shared UI Showcase" }), _jsxs(Typography, { variant: "body1", sx: { opacity: 0.9 }, children: ["Complete live showcase of all buttons, badges, avatars, cards, data grids, headers, charts, filters, empty & error states in ", _jsx("code", { children: "@xo-knee/shared" }), "."] })] }), _jsx(Button, { variant: "contained", startIcon: _jsx(RefreshCw, { size: 16 }), loading: loading, onClick: () => {
                                    setLoading(true);
                                    setTimeout(() => setLoading(false), 1200);
                                }, children: "Test Global Reload State" })] }) }), _jsxs(Grid, { container: true, spacing: 4, children: [_jsx(Grid, { item: true, xs: 12, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["1. Action Buttons (", _jsx("code", { children: "Button" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Wraps MUI Button with explicit disabled states, loading spinners, brand typography, and color tones." }), _jsxs(Stack, { spacing: 3, children: [_jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Contained Variant & Colors:" }), _jsxs(Stack, { direction: "row", spacing: 2, flexWrap: "wrap", useFlexGap: true, children: [_jsx(Button, { variant: "contained", children: "Primary Main" }), _jsx(Button, { variant: "contained", color: "secondary", children: "Secondary" }), _jsx(Button, { variant: "contained", color: "success", startIcon: _jsx(CheckCircle, { size: 16 }), children: "Success" }), _jsx(Button, { variant: "contained", color: "warning", children: "Warning" }), _jsx(Button, { variant: "contained", color: "error", startIcon: _jsx(Trash2, { size: 16 }), children: "Destructive" }), _jsx(Button, { variant: "contained", loading: true, children: "Loading State" }), _jsx(Button, { variant: "contained", disabled: true, children: "Disabled State" })] })] }), _jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Outlined Variant & Sizes:" }), _jsxs(Stack, { direction: "row", spacing: 2, flexWrap: "wrap", useFlexGap: true, alignItems: "center", children: [_jsx(Button, { variant: "outlined", size: "small", children: "Small Outlined" }), _jsx(Button, { variant: "outlined", size: "medium", startIcon: _jsx(Download, { size: 16 }), children: "Medium Outlined" }), _jsx(Button, { variant: "outlined", size: "large", children: "Large Outlined" }), _jsx(Button, { variant: "outlined", loading: true, children: "Loading Outlined" }), _jsx(Button, { variant: "outlined", disabled: true, children: "Disabled Outlined" })] })] }), _jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Text Variant:" }), _jsxs(Stack, { direction: "row", spacing: 2, flexWrap: "wrap", useFlexGap: true, children: [_jsx(Button, { variant: "text", children: "Text Button" }), _jsx(Button, { variant: "text", color: "secondary", children: "Secondary Text" }), _jsx(Button, { variant: "text", color: "error", children: "Cancel / Clear" })] })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["2. Status Badges (", _jsx("code", { children: "StatusBadge" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Communicates clinical status with explicit icon + tone for accessibility compliance." }), _jsxs(Stack, { spacing: 2, children: [_jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(Typography, { variant: "body2", width: 100, fontWeight: 600, children: "Success:" }), _jsx(StatusBadge, { label: "Completed", tone: "success", size: "small" }), _jsx(StatusBadge, { label: "Active Care Plan", tone: "success", size: "medium" })] }), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(Typography, { variant: "body2", width: 100, fontWeight: 600, children: "Warning:" }), _jsx(StatusBadge, { label: "Action Required", tone: "warning", size: "small" }), _jsx(StatusBadge, { label: "Pending Review", tone: "warning", size: "medium" })] }), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(Typography, { variant: "body2", width: 100, fontWeight: 600, children: "Error:" }), _jsx(StatusBadge, { label: "Cancelled", tone: "error", size: "small" }), _jsx(StatusBadge, { label: "System Fault", tone: "error", size: "medium" })] }), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(Typography, { variant: "body2", width: 100, fontWeight: 600, children: "Info:" }), _jsx(StatusBadge, { label: "Scheduled", tone: "info", size: "small" }), _jsx(StatusBadge, { label: "In Progress", tone: "info", size: "medium" })] }), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(Typography, { variant: "body2", width: 100, fontWeight: 600, children: "Default:" }), _jsx(StatusBadge, { label: "Draft State", tone: "default", size: "small" }), _jsx(StatusBadge, { label: "Archived", tone: "default", size: "medium" })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["3. User Avatars (", _jsx("code", { children: "UserAvatar" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Deterministic brand-derived background fallback with automatic initials generation." }), _jsxs(Stack, { spacing: 3, children: [_jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Initials & Color Hashing:" }), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(UserAvatar, { name: "Dr. Sarah Jenkins", size: 48 }), _jsx(UserAvatar, { name: "Rahul Sharma", size: 48 }), _jsx(UserAvatar, { name: "Sophia Sterling", size: 48 }), _jsx(UserAvatar, { name: "Alexander Wright", size: 48 })] })] }), _jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Custom Sizes:" }), _jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", children: [_jsx(UserAvatar, { name: "Admin User", size: 28 }), _jsx(UserAvatar, { name: "Admin User", size: 40 }), _jsx(UserAvatar, { name: "Admin User", size: 56 }), _jsx(UserAvatar, { name: "Admin User", size: 72 })] })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["4. Metric & Stat Cards (", _jsx("code", { children: "StatCard" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "KPI summary cards with values, trends, icons, and contextual color coding." }), _jsxs(Grid, { container: true, spacing: 3, children: [_jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(StatCard, { label: "Total Surgical Episodes", value: "1,248", tone: "default", icon: _jsx(Activity, { size: 24, color: "#0f172a" }) }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(StatCard, { label: "Active Patients", value: "842", tone: "info", icon: _jsx(Users, { size: 24, color: "#0284c7" }) }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(StatCard, { label: "Avg. KOOS Recovery Score", value: "92.4 / 100", tone: "success", icon: _jsx(CheckCircle, { size: 24, color: "#16a34a" }) }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 3, children: _jsx(StatCard, { label: "Pending Insurance Approvals", value: "14", tone: "warning", icon: _jsx(Zap, { size: 24, color: "#eab308" }) }) })] })] }) }), _jsx(Grid, { item: true, xs: 12, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["5. Page & Dashboard Headers (", _jsx("code", { children: "PageHeader" }), " & ", _jsx("code", { children: "DashboardHeader" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Standardized page top bars with titles, breadcrumbs, action buttons, and sorting controls." }), _jsxs(Stack, { spacing: 4, children: [_jsxs(Box, { sx: { border: '1px dashed #cbd5e1', p: 3, borderRadius: 2, background: '#fafafa' }, children: [_jsx(Typography, { variant: "caption", color: "primary", fontWeight: 700, display: "block", mb: 2, children: "DEMO: Standard PageHeader Component" }), _jsx(PageHeader, { title: "Outpatient Department (OPD) Consultations", description: "View today's patient queue, triage clinical cases, and review KOOS recovery progress.", primaryAction: _jsx(Button, { variant: "contained", startIcon: _jsx(Plus, { size: 16 }), children: "New Patient Consultation" }), actions: _jsx(Button, { variant: "outlined", startIcon: _jsx(Download, { size: 16 }), children: "Export Daily Roster" }) })] }), _jsxs(Box, { sx: { border: '1px dashed #cbd5e1', p: 3, borderRadius: 2, background: '#fafafa' }, children: [_jsx(Typography, { variant: "caption", color: "primary", fontWeight: 700, display: "block", mb: 2, children: "DEMO: Module Welcome Header (showSort=false \u2014 Standard Across All Welcome Pages)" }), _jsx(DashboardHeader, { userName: "Dr. Manickavel", subtitle: "Role: Tenant Admin \u2022 Organization: City Care Hospitals", showSort: false, actions: _jsx(Button, { variant: "contained", startIcon: _jsx(Plus, { size: 16 }), children: "Request Access" }) })] }), _jsxs(Box, { sx: { border: '1px dashed #cbd5e1', p: 3, borderRadius: 2, background: '#fafafa' }, children: [_jsx(Typography, { variant: "caption", color: "primary", fontWeight: 700, display: "block", mb: 2, children: "DEMO: DashboardHeader Component with Sort Controls Enabled (showSort=true)" }), _jsx(DashboardHeader, { userName: "Dr. Manickavel", subtitle: "Here's what's happening across your orthopedic surgeries and patient queues today.", showSort: true, currentSort: currentSort, onSortAZ: () => setCurrentSort('asc'), onSortZA: () => setCurrentSort('desc') })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["6. Search, Selection & FilterBar (", _jsx("code", { children: "SearchBar" }), ", ", _jsx("code", { children: "SelectField" }), ", ", _jsx("code", { children: "FilterBar" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Standard controls rendered above clinical data tables and lists." }), _jsxs(Stack, { spacing: 3, children: [_jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Standalone SearchBar:" }), _jsx(SearchBar, { value: searchValue, onChange: (val) => setSearchValue(val), placeholder: "Search patient, surgery, or implant serial..." })] }), _jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Standalone SelectField:" }), _jsx(SelectField, { label: "Select Care Status", value: selectValue, onChange: (val) => setSelectValue(val), options: [
                                                            { value: 'active', label: 'Active Care Plan' },
                                                            { value: 'completed', label: 'Discharged / Completed' },
                                                            { value: 'on_hold', label: 'On Hold' },
                                                        ] })] }), _jsx(Divider, {}), _jsxs(Box, { children: [_jsx(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: "Composed FilterBar Component:" }), _jsx(FilterBar, { searchValue: filterSearch, onSearchChange: setFilterSearch, searchPlaceholder: "Filter clinical cases...", filters: _jsx(SelectField, { value: "all", onChange: () => { }, options: [{ value: 'all', label: 'All Specializations' }] }), onOpenFilters: () => alert('Filter panel trigger clicked!') })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, md: 6, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["7. Feedback & Error States (", _jsx("code", { children: "LoadingState" }), ", ", _jsx("code", { children: "EmptyState" }), ", ", _jsx("code", { children: "ErrorState" }), ", ", _jsx("code", { children: "ErrorFallback" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Standardized feedback placeholders across clinical modules." }), _jsxs(Stack, { spacing: 3, children: [_jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: ["Table Skeleton Loading (", _jsx("code", { children: "LoadingState" }), "):"] }), _jsx(LoadingState, { variant: "table", rows: 2 })] }), _jsx(Divider, {}), _jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: ["Empty State Placeholder (", _jsx("code", { children: "EmptyState" }), "):"] }), _jsx(EmptyState, { title: "No Consultations Found", description: "No patient consultations match the selected filter criteria." })] }), _jsx(Divider, {}), _jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: ["Error State with Retry (", _jsx("code", { children: "ErrorState" }), "):"] }), _jsx(ErrorState, { title: "PACS Gateway Connection Error", description: "Failed to retrieve DICOM images from the imaging server.", onRetry: () => alert('Retrying PACS connection...') })] }), _jsx(Divider, {}), _jsxs(Box, { children: [_jsxs(Typography, { variant: "subtitle2", color: "text.secondary", mb: 1, children: ["Error Fallback Card (", _jsx("code", { children: "ErrorFallback" }), "):"] }), _jsx(ErrorFallback, { error: new Error('Uncaught rendering exception in surgical panel'), onReset: () => { } })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["8. Clinical Data Table & Row Actions (", _jsx("code", { children: "DataTable" }), " & ", _jsx("code", { children: "TableActions" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Sortable, paginated data grid used across OPD, Billing, HR, and Clinical modules. Demonstrates 4 action varieties across rows (Icons, Outlined Buttons, 3-Dots Dropdown Menu, Segmented Button Group)." }), _jsx(DataTable, { rowKey: (row) => row.id, columns: sampleColumns, rows: sampleRows }), _jsx(Divider, { sx: { my: 4 } }), _jsxs(Typography, { variant: "subtitle1", fontWeight: 700, mb: 1, children: ["Shared Component: ", _jsx("code", { children: "TableActions" }), " Variants Catalog"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Standardized row action handler supporting View, Edit, and Delete triggers in 5 visual styles." }), _jsxs(Grid, { container: true, spacing: 2, children: [_jsx(Grid, { item: true, xs: 12, sm: 6, md: 2.4, children: _jsxs(Box, { sx: { p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }, children: [_jsx(Typography, { variant: "caption", fontWeight: 700, color: "text.secondary", display: "block", mb: 1.5, children: "1. 'icons' (Tooltips)" }), _jsx(Stack, { direction: "row", justifyContent: "center", children: _jsx(TableActions, { variant: "icons", onView: () => alert('View'), onEdit: () => alert('Edit'), onDelete: () => alert('Delete') }) })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 2.4, children: _jsxs(Box, { sx: { p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }, children: [_jsx(Typography, { variant: "caption", fontWeight: 700, color: "text.secondary", display: "block", mb: 1.5, children: "2. 'outlined' (Subtle)" }), _jsx(Stack, { direction: "row", justifyContent: "center", children: _jsx(TableActions, { variant: "outlined", onView: () => alert('View'), onEdit: () => alert('Edit'), onDelete: () => alert('Delete') }) })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 2.4, children: _jsxs(Box, { sx: { p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }, children: [_jsx(Typography, { variant: "caption", fontWeight: 700, color: "text.secondary", display: "block", mb: 1.5, children: "3. 'menu' (Dropdown)" }), _jsx(Stack, { direction: "row", justifyContent: "center", children: _jsx(TableActions, { variant: "menu", onView: () => alert('View'), onEdit: () => alert('Edit'), onDelete: () => alert('Delete') }) })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 2.4, children: _jsxs(Box, { sx: { p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }, children: [_jsx(Typography, { variant: "caption", fontWeight: 700, color: "text.secondary", display: "block", mb: 1.5, children: "4. 'grouped' (Segmented)" }), _jsx(Stack, { direction: "row", justifyContent: "center", children: _jsx(TableActions, { variant: "grouped", onView: () => alert('View'), onEdit: () => alert('Edit'), onDelete: () => alert('Delete') }) })] }) }), _jsx(Grid, { item: true, xs: 12, sm: 6, md: 2.4, children: _jsxs(Box, { sx: { p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }, children: [_jsx(Typography, { variant: "caption", fontWeight: 700, color: "text.secondary", display: "block", mb: 1.5, children: "5. 'buttons' (Solid)" }), _jsx(Stack, { direction: "row", justifyContent: "center", children: _jsx(TableActions, { variant: "buttons", onView: () => alert('View'), onEdit: () => alert('Edit'), onDelete: () => alert('Delete') }) })] }) })] })] }) }), _jsx(Grid, { item: true, xs: 12, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["9. Module Cards & Grid System (", _jsx("code", { children: "ModuleCard" }), ", ", _jsx("code", { children: "ModuleGridCard" }), ", ", _jsx("code", { children: "ModuleGrid" }), ")"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Healthcare ERP launcher cards with soft pastel icon containers and hover lift animations." }), _jsxs(Grid, { container: true, spacing: 4, children: [_jsxs(Grid, { item: true, xs: 12, md: 4, children: [_jsxs(Typography, { variant: "subtitle2", color: "text.secondary", mb: 2, children: ["Single Module Card (", _jsx("code", { children: "ModuleCard" }), "):"] }), _jsx(ModuleCard, { module: sampleModuleInfo, onClick: () => alert('Clicked OPD module card!') })] }), _jsxs(Grid, { item: true, xs: 12, md: 8, children: [_jsxs(Typography, { variant: "subtitle2", color: "text.secondary", mb: 2, children: ["Module Launcher Grid (", _jsx("code", { children: "ModuleGrid" }), "):"] }), _jsx(ModuleGrid, { modules: sampleGridModules, onModuleClick: (mod) => alert(`Selected module: ${mod.title}`) })] })] })] }) }), _jsx(Grid, { item: true, xs: 12, children: _jsxs(Paper, { sx: { p: 3, borderRadius: 'var(--radius-lg, 12px)' }, children: [_jsxs(Typography, { variant: "h6", fontWeight: 700, mb: 1, children: ["10. Analytical Charts (", _jsx("code", { children: "Chart" }), " - ApexCharts Wrapper)"] }), _jsx(Typography, { variant: "body2", color: "text.secondary", mb: 3, children: "Theme-aware charting wrapper for surgical trends, clinical outcome progression, and procedure breakdown." }), _jsxs(Grid, { container: true, spacing: 4, children: [_jsx(Grid, { item: true, xs: 12, md: 8, children: _jsxs(Box, { sx: { border: '1px solid #e2e8f0', p: 2, borderRadius: 2 }, children: [_jsx(Typography, { variant: "subtitle2", fontWeight: 600, mb: 2, children: "Monthly Surgery Volume Trend (Line Chart)" }), _jsx(Chart, { type: "line", series: lineChartSeries, options: lineChartOptions, height: 280 })] }) }), _jsx(Grid, { item: true, xs: 12, md: 4, children: _jsxs(Box, { sx: { border: '1px solid #e2e8f0', p: 2, borderRadius: 2 }, children: [_jsx(Typography, { variant: "subtitle2", fontWeight: 600, mb: 2, children: "Procedure Distribution (Donut Chart)" }), _jsx(Chart, { type: "donut", series: donutSeries, options: donutOptions, height: 280 })] }) })] })] }) })] })] }) }));
}
//# sourceMappingURL=DesignSystemShowcase.js.map