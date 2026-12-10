import React, { useState, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
  Paper,
  Grid,
  Chip,
  Divider,
  TextField,
  MenuItem
} from '@mui/material';
import {
  Button,
  StatusBadge,
  UserAvatar,
  StatCard,
  DataTable,
  SearchBar,
  SelectField,
  FilterBar,
  LoadingState,
  EmptyState,
  ErrorState,
  ErrorFallback,
  PageHeader,
  DashboardHeader,
  ModuleCard,
  ModuleGridCard,
  ModuleGrid,
  TableActions,
  Chart,
  Logo,
  PriorityAlertChip,
  LiveSyncChip,
  DynamicTable,
  DynamicField
} from '../components';
import {
  Plus,
  Download,
  RefreshCw,
  Trash2,
  Activity,
  Users,
  CheckCircle,
  Stethoscope,
  BarChart3,
  Calendar,
  Settings,
  Filter,
  ShieldCheck,
  Zap,
  UsersRound,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

const MEDICINE_CATALOG = [
  { name: 'Paracetamol 500 mg', category: 'Analgesic' },
  { name: 'Ibuprofen 400 mg', category: 'Anti-inflammatory' },
  { name: 'Amoxicillin 250 mg', category: 'Antibiotic' },
  { name: 'Cetirizine 10 mg', category: 'Antihistamine' },
  { name: 'Omeprazole 20 mg', category: 'Gastrointestinal' },
  { name: 'Metformin 500 mg', category: 'Antidiabetic' },
  { name: 'Pantoprazole 40 mg', category: 'Gastrointestinal' },
  { name: 'Vitamin D3 1000 IU', category: 'Supplement' },
  { name: 'Saline 0.9% (500 mL)', category: 'IV solution' },
  { name: 'Diclofenac Gel 1%', category: 'Topical anti-inflammatory' },
] as const;

const DEMO_FIRST_NAMES = [
  'Aarav', 'Aisha', 'Ananya', 'Arjun', 'Isha', 'Kiran', 'Meera', 'Neha',
  'Priya', 'Rahul', 'Rohan', 'Sanjay', 'Sara', 'Sofia', 'Vikram',
] as const;
const DEMO_LAST_NAMES = [
  'Arora', 'Banerjee', 'Das', 'Iyer', 'Kapoor', 'Kumar', 'Mehta',
  'Nair', 'Patel', 'Rao', 'Shah', 'Sharma', 'Singh', 'Thomas',
] as const;

function randomInteger(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function futureOrPastDate(dayOffset: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

// Fields, business labels, and category relationships come from the consumer.
// All ROWS are generated at runtime, never assembled from fixed sample rows.
const PHARMACY_FIELDS: readonly DynamicField[] = [
  { key: 'itemRef', header: 'ITEM ID', kind: 'reference', prefix: 'MED', digits: 6 },
  { key: 'medicine', header: 'MEDICINE', kind: 'choice',
    choices: MEDICINE_CATALOG.map((item) => item.name) },
  { key: 'category', header: 'CATEGORY', kind: 'computed',
    compute: (row) => MEDICINE_CATALOG.find((item) => item.name === row.medicine)?.category ?? 'Uncategorized' },
  { key: 'batchRef', header: 'BATCH NUMBER', kind: 'reference', prefix: 'BATCH', digits: 6 },
  { key: 'reorderLevel', header: 'REORDER LEVEL', kind: 'number', min: 25, max: 65 },
  { key: 'quantity', header: 'AVAILABLE UNITS', kind: 'computed',
    compute: (row) => {
      // Sample a useful mixture of out-of-stock, low-stock, and healthy quantities.
      const distribution = Math.random();
      if (distribution < 0.12) return 0;
      if (distribution < 0.38) return randomInteger(1, Number(row.reorderLevel));
      return randomInteger(Number(row.reorderLevel) + 1, 260);
    },
  },
  { key: 'stockStatus', header: 'STOCK STATUS', kind: 'computed',
    compute: (row) => Number(row.quantity) === 0 ? 'Out of Stock'
      : Number(row.quantity) <= Number(row.reorderLevel) ? 'Low Stock' : 'In Stock',
  },
  { key: 'expiryDate', header: 'EXPIRY DATE', kind: 'computed', format: 'date',
    compute: () => futureOrPastDate(randomInteger(90, 720)) },
];

const PATIENT_FIELDS: readonly DynamicField[] = [
  { key: 'patientRef', header: 'PATIENT ID', kind: 'reference', prefix: 'PAT', digits: 6 },
  { key: '_first', header: 'First name', kind: 'choice', choices: DEMO_FIRST_NAMES, hidden: true },
  { key: '_last', header: 'Last name', kind: 'choice', choices: DEMO_LAST_NAMES, hidden: true },
  { key: 'patientName', header: 'SYNTHETIC PATIENT NAME', kind: 'computed',
    compute: (row) => `${row._first} ${row._last}` },
  { key: 'service', header: 'SERVICE / VISIT TYPE', kind: 'choice',
    choices: [
      'Orthopaedic consultation',
      'Physiotherapy assessment',
      'Postoperative review',
      'Imaging review',
      'Rehabilitation follow-up',
    ] },
  { key: 'status', header: 'APPOINTMENT STATUS', kind: 'choice',
    choices: ['Scheduled', 'In Progress', 'Completed', 'Action Required'] },
  { key: 'appointmentDate', header: 'APPOINTMENT DATE', kind: 'computed', format: 'date',
    compute: (row) => {
      switch (row.status) {
        case 'Scheduled': return futureOrPastDate(randomInteger(1, 28));
        case 'Completed': return futureOrPastDate(-randomInteger(1, 28));
        case 'In Progress': return futureOrPastDate(0);
        default: return futureOrPastDate(randomInteger(-2, 3));
      }
    },
  },
  { key: 'visitRef', header: 'VISIT REFERENCE', kind: 'reference', prefix: 'VIS', digits: 6 },
];

const PHARMACY_STATUS_TONES = {
  'In Stock': 'success', 'Low Stock': 'warning', 'Out of Stock': 'error',
} as const;
const PATIENT_STATUS_TONES = {
  Scheduled: 'info', 'In Progress': 'info', Completed: 'success',
  'Action Required': 'warning',
} as const;

type TableMode = 'pharmacy' | 'patients' | 'builder';
type BuilderKind = 'reference' | 'number' | 'date' | 'choice';

/** No row state or domain logic lives in the reusable shared component. */
function FrontendLiveTableShowcase() {
  const [mode, setMode] = React.useState<TableMode>('pharmacy');
  const [intervalMs, setIntervalMs] = React.useState(5000);
  const [customFields, setCustomFields] = React.useState<DynamicField[]>([]);
  const [newColumn, setNewColumn] = React.useState('');
  const [fieldKind, setFieldKind] = React.useState<BuilderKind>('reference');
  const [prefix, setPrefix] = React.useState('REF');
  const [minimum, setMinimum] = React.useState('1');
  const [maximum, setMaximum] = React.useState('100');
  const [choices, setChoices] = React.useState('');
  const [builderError, setBuilderError] = React.useState('');

  const schemaSignature = React.useMemo(() => customFields.map((field) => {
    if (field.kind === 'number') return `${field.key}:${field.kind}:${field.min}:${field.max}`;
    if (field.kind === 'choice') return `${field.key}:${field.kind}:${field.choices?.join(',')}`;
    if (field.kind === 'reference') return `${field.key}:${field.kind}:${field.prefix}`;
    return `${field.key}:${field.kind}`;
  }).join('|'), [customFields]);

  // Short, stable storage namespace for each distinct custom schema.
  const schemaHash = Array.from(schemaSignature).reduce(
    (hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 7
  ).toString(36);

  const addColumn = () => {
    const header = newColumn.trim();
    if (!header) return setBuilderError('Enter a column name.');
    if (customFields.some((field) => field.header.toLowerCase() === header.toLowerCase())) {
      return setBuilderError('This column already exists.');
    }

    const minimumNumber = Number(minimum);
    const maximumNumber = Number(maximum);
    if (fieldKind === 'number' && (
      !minimum.trim() || !maximum.trim() ||
      !Number.isInteger(minimumNumber) || !Number.isInteger(maximumNumber) ||
      minimumNumber > maximumNumber
    )) return setBuilderError('Enter valid whole-number minimum and maximum values.');

    const choiceList = choices.split(',').map((item) => item.trim()).filter(Boolean);
    if (fieldKind === 'choice' && !choiceList.length) {
      return setBuilderError('Enter comma-separated meaningful choices for this column.');
    }
    if (fieldKind === 'reference' && !prefix.trim().replace(/[^a-z0-9]/gi, '')) {
      return setBuilderError('Provide a reference prefix such as REF, ITEM, or VIS.');
    }

    const base = header.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'field';
    let key = base;
    let index = 2;
    while (['_createdAt', 'id', 'actions'].includes(key) || customFields.some((item) => item.key === key)) {
      key = `${base}_${index++}`;
    }

    let field: DynamicField;
    switch (fieldKind) {
      case 'number':
        field = { key, header, kind: 'number', min: minimumNumber, max: maximumNumber };
        break;
      case 'choice':
        field = { key, header, kind: 'choice', choices: [...new Set(choiceList)] };
        break;
      case 'date':
        field = { key, header, kind: 'date', daysBack: 30, daysAhead: 30 };
        break;
      default:
        field = { key, header, kind: 'reference', prefix: prefix.trim().toUpperCase(), digits: 6 };
    }
    setCustomFields((previous) => [...previous, field]);
    setNewColumn('');
    setBuilderError('');
  };

  const demo: {
    title: string;
    namespace: string;
    fields: readonly DynamicField[];
    statusFieldKey?: string;
    statusTones?: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'>;
  } = mode === 'pharmacy'
    ? {
        title: 'Pharmacy Inventory · Synthetic Demonstration',
        namespace: 'pharmacy-meaningful-v2',
        fields: PHARMACY_FIELDS,
        statusFieldKey: 'stockStatus',
        statusTones: PHARMACY_STATUS_TONES,
      }
    : mode === 'patients'
      ? {
          title: 'Patient Appointments · Synthetic Demonstration',
          namespace: 'patient-meaningful-v2',
          fields: PATIENT_FIELDS,
          statusFieldKey: 'status',
          statusTones: PATIENT_STATUS_TONES,
        }
      : {
          title: 'Your Custom Frontend Table',
          namespace: `custom-meaningful-v2-${schemaHash}`,
          fields: customFields,
        };

  return (
    <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: 'var(--radius-lg, 12px)',
      width: '100%', overflow: 'hidden' }}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }} gap={2} sx={{ mb: 2 }}>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            12. Dynamic Table &amp; Frontend LiveSync
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Realistic-looking, clearly simulated pharmacy and appointment data. New records
            are generated automatically using meaningful field rules—no backend or fixed rows.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip color="success" variant="outlined" size="small" label="FRONTEND ONLY" />
          <Chip color="primary" variant="outlined" size="small" label="NO FIXED ROWS" />
          <Chip variant="outlined" size="small" label="SIMULATED DATA" />
        </Stack>
      </Stack>
      <Divider sx={{ mb: 2.5 }} />

      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }} gap={2} sx={{ mb: 2.5 }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button variant={mode === 'pharmacy' ? 'contained' : 'outlined'}
            onClick={() => setMode('pharmacy')}>Pharmacy</Button>
          <Button variant={mode === 'patients' ? 'contained' : 'outlined'}
            onClick={() => setMode('patients')}>Patient Appointments</Button>
          <Button variant={mode === 'builder' ? 'contained' : 'outlined'}
            onClick={() => setMode('builder')}>Custom Table Builder</Button>
        </Stack>
        <TextField size="small" select label="New record every" value={intervalMs}
          onChange={(event) => setIntervalMs(Number(event.target.value))}
          sx={{ minWidth: 185 }}>
          <MenuItem value={2000}>2 seconds</MenuItem>
          <MenuItem value={5000}>5 seconds</MenuItem>
          <MenuItem value={10000}>10 seconds</MenuItem>
          <MenuItem value={30000}>30 seconds</MenuItem>
        </TextField>
      </Stack>

      {mode === 'builder' && (
        <Box sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2, mb: 2.5,
          bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <Typography variant="subtitle1" fontWeight={700} mb={1}>
            Configure your own meaningful columns
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Use formatted references, numbers, dates, or your own list of meaningful values.
            New rows will be created automatically from the schema you define.
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} alignItems="flex-start" gap={1.5}>
            <TextField size="small" label="Column name" value={newColumn}
              onChange={(event) => { setNewColumn(event.target.value); setBuilderError(''); }}
              onKeyDown={(event) => { if (event.key === 'Enter') addColumn(); }}
              sx={{ minWidth: 160, flex: 2 }} />
            <TextField size="small" select label="Value type" value={fieldKind}
              onChange={(event) => setFieldKind(event.target.value as BuilderKind)}
              sx={{ minWidth: 160, flex: 1 }}>
              <MenuItem value="reference">Formatted reference</MenuItem>
              <MenuItem value="choice">Configured values</MenuItem>
              <MenuItem value="number">Number within range</MenuItem>
              <MenuItem value="date">Recent / upcoming date</MenuItem>
            </TextField>
            {fieldKind === 'reference' && (
              <TextField size="small" label="Prefix" value={prefix}
                onChange={(event) => setPrefix(event.target.value)} sx={{ minWidth: 100, flex: 1 }} />
            )}
            {fieldKind === 'choice' && (
              <TextField size="small" label="Comma-separated choices" value={choices}
                placeholder="Pending, Approved, Completed"
                onChange={(event) => setChoices(event.target.value)}
                sx={{ minWidth: 220, flex: 2 }} />
            )}
            {fieldKind === 'number' && (
              <>
                <TextField size="small" type="number" label="Min" value={minimum}
                  onChange={(event) => setMinimum(event.target.value)} sx={{ maxWidth: 100 }} />
                <TextField size="small" type="number" label="Max" value={maximum}
                  onChange={(event) => setMaximum(event.target.value)} sx={{ maxWidth: 100 }} />
              </>
            )}
            <Button variant="contained" onClick={addColumn} startIcon={<Plus size={16} />}
              sx={{ minHeight: 40, whiteSpace: 'nowrap' }}>Add Column</Button>
          </Stack>
          {builderError && (
            <Typography variant="caption" sx={{ color: 'error.main', display: 'block', mt: 1 }}>
              {builderError}
            </Typography>
          )}
          {customFields.length > 0 && (
            <Stack direction="row" flexWrap="wrap" useFlexGap gap={1} sx={{ mt: 2 }}>
              {customFields.map((field) => (
                <Chip key={field.key} label={`${field.header} · ${field.kind}`}
                  variant="outlined" onDelete={() => setCustomFields((current) =>
                    current.filter((item) => item.key !== field.key)
                  )} />
              ))}
            </Stack>
          )}
        </Box>
      )}

      {demo.fields.length ? (
        <DynamicTable
          key={demo.namespace}
          title={demo.title}
          namespace={demo.namespace}
          fields={demo.fields}
          intervalMs={intervalMs}
          statusFieldKey={demo.statusFieldKey}
          statusTones={demo.statusTones}
        />
      ) : (
        <EmptyState title="No custom columns yet"
          description="Add a column above to start generating your own records." />
      )}

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
        All names, medicines, appointments and stock numbers are simulated. The reference
        vocabularies define valid-looking values; no real inventory or clinical data is read.
        LiveSync here is browser-local storage, not a server connection.
      </Typography>
    </Paper>
  );
}

export function DesignSystemShowcase() {
  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [selectValue, setSelectValue] = useState('active');
  const [currentSort, setCurrentSort] = useState<'asc' | 'desc' | 'none'>('asc');
  const [filterSearch, setFilterSearch] = useState('');

  // Sample data for DataTable
  const sampleColumns = [
    { key: 'id', header: 'Patient ID' },
    { key: 'name', header: 'Patient Name' },
    { key: 'procedure', header: 'Procedure' },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <StatusBadge label={row.statusLabel} tone={row.tone} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions (Varieties)',
      render: (row: any) => (
        <TableActions
          variant={row.actionVariant}
          onView={() => alert(`Viewing record: ${row.name}`)}
          onEdit={() => alert(`Editing record: ${row.name}`)}
          onDelete={() => alert(`Deleting record: ${row.name}`)}
        />
      ),
    },
  ];

  const sampleRows = [
    {
      id: 'P-1001',
      name: 'Eleanor Vance',
      procedure: 'Total Knee Arthroplasty (TKA)',
      statusLabel: 'Completed',
      tone: 'success' as const,
      actionVariant: 'icons' as const,
    },
    {
      id: 'P-1002',
      name: 'Marcus Brody',
      procedure: 'Unicompartmental Knee (UKA)',
      statusLabel: 'Scheduled',
      tone: 'info' as const,
      actionVariant: 'outlined' as const,
    },
    {
      id: 'P-1003',
      name: 'Sophia Sterling',
      procedure: 'Knee Revision Surgery',
      statusLabel: 'Action Required',
      tone: 'warning' as const,
      actionVariant: 'menu' as const,
    },
    {
      id: 'P-1004',
      name: 'David Miller',
      procedure: 'ACL Reconstruction',
      statusLabel: 'Cancelled',
      tone: 'error' as const,
      actionVariant: 'grouped' as const,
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
  const lineChartOptions: any = {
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

  const donutOptions: any = {
    labels: ['TKA', 'UKA', 'ACL Revision', 'Patellofemoral'],
    colors: ['#0f172a', '#0284c7', '#eab308', '#ef4444'],
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
  };

  const donutSeries = [44, 25, 19, 12];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'var(--surface-background, #f8fafc)', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header Showcase Banner */}
        <Paper
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 'var(--radius-lg, 12px)',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0369a1 100%)',
            color: '#fff',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
            <Stack spacing={1}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Logo />
                <Chip label="All-in-One Component Catalog" color="primary" size="small" sx={{ fontWeight: 700 }} />
                <Chip label="26 Components & Layouts" color="secondary" size="small" />
              </Stack>
              <Typography variant="h4" fontWeight={700}>
                XO-Knees Design System & Shared UI Showcase
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Complete live showcase of all buttons, badges, avatars, cards, data grids, headers, charts, filters, empty & error states in <code>@xo-knee/shared</code>.
              </Typography>
            </Stack>
            <Button
              variant="contained"
              startIcon={<RefreshCw size={16} />}
              loading={loading}
              onClick={() => {
                setLoading(true);
                setTimeout(() => setLoading(false), 1200);
              }}
            >
              Test Global Reload State
            </Button>
          </Stack>
        </Paper>

        <Grid container spacing={4}>
          {/* SECTION 1: BUTTONS */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                1. Action Buttons (<code>Button</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Wraps MUI Button with explicit disabled states, loading spinners, brand typography, and color tones.
              </Typography>

              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Contained Variant & Colors:</Typography>
                  <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                    <Button variant="contained">Primary Main</Button>
                    <Button variant="contained" color="secondary">Secondary</Button>
                    <Button variant="contained" color="success" startIcon={<CheckCircle size={16} />}>Success</Button>
                    <Button variant="contained" color="warning">Warning</Button>
                    <Button variant="contained" color="error" startIcon={<Trash2 size={16} />}>Destructive</Button>
                    <Button variant="contained" loading={true}>Loading State</Button>
                    <Button variant="contained" disabled={true}>Disabled State</Button>
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Outlined Variant & Sizes:</Typography>
                  <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
                    <Button variant="outlined" size="small">Small Outlined</Button>
                    <Button variant="outlined" size="medium" startIcon={<Download size={16} />}>Medium Outlined</Button>
                    <Button variant="outlined" size="large">Large Outlined</Button>
                    <Button variant="outlined" loading={true}>Loading Outlined</Button>
                    <Button variant="outlined" disabled={true}>Disabled Outlined</Button>
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Text Variant:</Typography>
                  <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                    <Button variant="text">Text Button</Button>
                    <Button variant="text" color="secondary">Secondary Text</Button>
                    <Button variant="text" color="error">Cancel / Clear</Button>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 2: STATUS BADGES */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                2. Status Badges (<code>StatusBadge</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Communicates clinical status with explicit icon + tone for accessibility compliance.
              </Typography>

              <Stack spacing={2}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="body2" width={100} fontWeight={600}>Success:</Typography>
                  <StatusBadge label="Completed" tone="success" size="small" />
                  <StatusBadge label="Active Care Plan" tone="success" size="medium" />
                </Stack>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="body2" width={100} fontWeight={600}>Warning:</Typography>
                  <StatusBadge label="Action Required" tone="warning" size="small" />
                  <StatusBadge label="Pending Review" tone="warning" size="medium" />
                </Stack>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="body2" width={100} fontWeight={600}>Error:</Typography>
                  <StatusBadge label="Cancelled" tone="error" size="small" />
                  <StatusBadge label="System Fault" tone="error" size="medium" />
                </Stack>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="body2" width={100} fontWeight={600}>Info:</Typography>
                  <StatusBadge label="Scheduled" tone="info" size="small" />
                  <StatusBadge label="In Progress" tone="info" size="medium" />
                </Stack>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography variant="body2" width={100} fontWeight={600}>Default:</Typography>
                  <StatusBadge label="Draft State" tone="default" size="small" />
                  <StatusBadge label="Archived" tone="default" size="medium" />
                </Stack>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 3: USER AVATARS */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                3. User Avatars (<code>UserAvatar</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Deterministic brand-derived background fallback with automatic initials generation.
              </Typography>

              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Initials & Color Hashing:</Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <UserAvatar name="Dr. Sarah Jenkins" size={48} />
                    <UserAvatar name="Rahul Sharma" size={48} />
                    <UserAvatar name="Sophia Sterling" size={48} />
                    <UserAvatar name="Alexander Wright" size={48} />
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Custom Sizes:</Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <UserAvatar name="Admin User" size={28} />
                    <UserAvatar name="Admin User" size={40} />
                    <UserAvatar name="Admin User" size={56} />
                    <UserAvatar name="Admin User" size={72} />
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 4: METRICS & STAT CARDS */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                4. Metric & Stat Cards (<code>StatCard</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                KPI summary cards with values, trends, icons, and contextual color coding.
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    label="Total Surgical Episodes"
                    value="1,248"
                    tone="default"
                    icon={<Activity size={24} color="#0f172a" />}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    label="Active Patients"
                    value="842"
                    tone="info"
                    icon={<Users size={24} color="#0284c7" />}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    label="Avg. KOOS Recovery Score"
                    value="92.4 / 100"
                    tone="success"
                    icon={<CheckCircle size={24} color="#16a34a" />}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    label="Pending Insurance Approvals"
                    value="14"
                    tone="warning"
                    icon={<Zap size={24} color="#eab308" />}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* SECTION 5: PAGE & DASHBOARD HEADERS */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                5. Page & Dashboard Headers (<code>PageHeader</code> & <code>DashboardHeader</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Standardized page top bars with titles, breadcrumbs, action buttons, and sorting controls.
              </Typography>

              <Stack spacing={4}>
                <Box sx={{ border: '1px dashed #cbd5e1', p: 3, borderRadius: 2, background: '#fafafa' }}>
                  <Typography variant="caption" color="primary" fontWeight={700} display="block" mb={2}>
                    DEMO: Standard PageHeader Component
                  </Typography>
                  <PageHeader
                    title="Outpatient Department (OPD) Consultations"
                    description="View today's patient queue, triage clinical cases, and review KOOS recovery progress."
                    primaryAction={
                      <Button variant="contained" startIcon={<Plus size={16} />}>
                        New Patient Consultation
                      </Button>
                    }
                    actions={
                      <Button variant="outlined" startIcon={<Download size={16} />}>
                        Export Daily Roster
                      </Button>
                    }
                  />
                </Box>

                <Box sx={{ border: '1px dashed #cbd5e1', p: 3, borderRadius: 2, background: '#fafafa' }}>
                  <Typography variant="caption" color="primary" fontWeight={700} display="block" mb={2}>
                    DEMO: Module Welcome Header (showSort=false — Standard Across All Welcome Pages)
                  </Typography>
                  <DashboardHeader
                    userName="Dr. Manickavel"
                    subtitle="Role: Tenant Admin • Organization: City Care Hospitals"
                    showSort={false}
                    actions={
                      <Button variant="contained" startIcon={<Plus size={16} />}>
                        Request Access
                      </Button>
                    }
                  />
                </Box>

                <Box sx={{ border: '1px dashed #cbd5e1', p: 3, borderRadius: 2, background: '#fafafa' }}>
                  <Typography variant="caption" color="primary" fontWeight={700} display="block" mb={2}>
                    DEMO: DashboardHeader Component with Sort Controls Enabled (showSort=true)
                  </Typography>
                  <DashboardHeader
                    userName="Dr. Manickavel"
                    subtitle="Here's what's happening across your orthopedic surgeries and patient queues today."
                    showSort={true}
                    currentSort={currentSort}
                    onSortAZ={() => setCurrentSort('asc')}
                    onSortZA={() => setCurrentSort('desc')}
                  />
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 6: SEARCH, SELECT & FILTERBAR */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                6. Search, Selection & FilterBar (<code>SearchBar</code>, <code>SelectField</code>, <code>FilterBar</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Standard controls rendered above clinical data tables and lists.
              </Typography>

              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Standalone SearchBar:</Typography>
                  <SearchBar
                    value={searchValue}
                    onChange={(val: string) => setSearchValue(val)}
                    placeholder="Search patient, surgery, or implant serial..."
                  />
                </Box>

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Standalone SelectField:</Typography>
                  <SelectField
                    label="Select Care Status"
                    value={selectValue}
                    onChange={(val: any) => setSelectValue(val)}
                    options={[
                      { value: 'active', label: 'Active Care Plan' },
                      { value: 'completed', label: 'Discharged / Completed' },
                      { value: 'on_hold', label: 'On Hold' },
                    ]}
                  />
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Composed FilterBar Component:</Typography>
                  <FilterBar
                    searchValue={filterSearch}
                    onSearchChange={setFilterSearch}
                    searchPlaceholder="Filter clinical cases..."
                    filters={
                      <SelectField
                        value="all"
                        onChange={() => {}}
                        options={[{ value: 'all', label: 'All Specializations' }]}
                      />
                    }
                    onOpenFilters={() => alert('Filter panel trigger clicked!')}
                  />
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 7: FEEDBACK, LOADING & ERROR STATES */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)', height: '100%' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                7. Feedback & Error States (<code>LoadingState</code>, <code>EmptyState</code>, <code>ErrorState</code>, <code>ErrorFallback</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Standardized feedback placeholders across clinical modules.
              </Typography>

              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Table Skeleton Loading (<code>LoadingState</code>):</Typography>
                  <LoadingState variant="table" rows={2} />
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Empty State Placeholder (<code>EmptyState</code>):</Typography>
                  <EmptyState
                    title="No Consultations Found"
                    description="No patient consultations match the selected filter criteria."
                  />
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Error State with Retry (<code>ErrorState</code>):</Typography>
                  <ErrorState
                    title="PACS Gateway Connection Error"
                    description="Failed to retrieve DICOM images from the imaging server."
                    onRetry={() => alert('Retrying PACS connection...')}
                  />
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={1}>Error Fallback Card (<code>ErrorFallback</code>):</Typography>
                  <ErrorFallback error={new Error('Uncaught rendering exception in surgical panel')} onReset={() => {}} />
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 8: CLINICAL DATA TABLE & TABLE ACTIONS */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                8. Clinical Data Table & Row Actions (<code>DataTable</code> & <code>TableActions</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Sortable, paginated data grid used across OPD, Billing, HR, and Clinical modules. Demonstrates 4 action varieties across rows (Icons, Outlined Buttons, 3-Dots Dropdown Menu, Segmented Button Group).
              </Typography>

              <DataTable
                rowKey={(row: any) => row.id}
                columns={sampleColumns}
                rows={sampleRows}
              />

              <Divider sx={{ my: 4 }} />

              <Typography variant="subtitle1" fontWeight={700} mb={1}>
                Shared Component: <code>TableActions</code> Variants Catalog
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Standardized row action handler supporting View, Edit, and Delete triggers in 5 visual styles.
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={2.4}>
                  <Box sx={{ p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1.5}>
                      1. 'icons' (Tooltips)
                    </Typography>
                    <Stack direction="row" justifyContent="center">
                      <TableActions
                        variant="icons"
                        onView={() => alert('View')}
                        onEdit={() => alert('Edit')}
                        onDelete={() => alert('Delete')}
                      />
                    </Stack>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2.4}>
                  <Box sx={{ p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1.5}>
                      2. 'outlined' (Subtle)
                    </Typography>
                    <Stack direction="row" justifyContent="center">
                      <TableActions
                        variant="outlined"
                        onView={() => alert('View')}
                        onEdit={() => alert('Edit')}
                        onDelete={() => alert('Delete')}
                      />
                    </Stack>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2.4}>
                  <Box sx={{ p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1.5}>
                      3. 'menu' (Dropdown)
                    </Typography>
                    <Stack direction="row" justifyContent="center">
                      <TableActions
                        variant="menu"
                        onView={() => alert('View')}
                        onEdit={() => alert('Edit')}
                        onDelete={() => alert('Delete')}
                      />
                    </Stack>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2.4}>
                  <Box sx={{ p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1.5}>
                      4. 'grouped' (Segmented)
                    </Typography>
                    <Stack direction="row" justifyContent="center">
                      <TableActions
                        variant="grouped"
                        onView={() => alert('View')}
                        onEdit={() => alert('Edit')}
                        onDelete={() => alert('Delete')}
                      />
                    </Stack>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={2.4}>
                  <Box sx={{ p: 2, border: '1px solid #e2e8f0', borderRadius: 2, textAlign: 'center', height: '100%' }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1.5}>
                      5. 'buttons' (Solid)
                    </Typography>
                    <Stack direction="row" justifyContent="center">
                      <TableActions
                        variant="buttons"
                        onView={() => alert('View')}
                        onEdit={() => alert('Edit')}
                        onDelete={() => alert('Delete')}
                      />
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* SECTION 9: MODULE CARDS & GRID */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                9. Module Cards & Grid System (<code>ModuleCard</code>, <code>ModuleGridCard</code>, <code>ModuleGrid</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Healthcare ERP launcher cards with soft pastel icon containers and hover lift animations.
              </Typography>

              <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="text.secondary" mb={2}>Single Module Card (<code>ModuleCard</code>):</Typography>
                  <ModuleCard
                    module={sampleModuleInfo}
                    onClick={() => alert('Clicked OPD module card!')}
                  />
                </Grid>

                <Grid item xs={12} md={8}>
                  <Typography variant="subtitle2" color="text.secondary" mb={2}>Module Launcher Grid (<code>ModuleGrid</code>):</Typography>
                  <ModuleGrid
                    modules={sampleGridModules}
                    onModuleClick={(mod) => alert(`Selected module: ${mod.title}`)}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* SECTION 10: ANALYTICAL CHARTS */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                10. Analytical Charts (<code>Chart</code> - ApexCharts Wrapper)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Theme-aware charting wrapper for surgical trends, clinical outcome progression, and procedure breakdown.
              </Typography>

              <Grid container spacing={4}>
                <Grid item xs={12} md={8}>
                  <Box sx={{ border: '1px solid #e2e8f0', p: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" fontWeight={600} mb={2}>
                      Monthly Surgery Volume Trend (Line Chart)
                    </Typography>
                    <Chart
                      type="line"
                      series={lineChartSeries}
                      options={lineChartOptions}
                      height={280}
                    />
                  </Box>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Box sx={{ border: '1px solid #e2e8f0', p: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" fontWeight={600} mb={2}>
                      Procedure Distribution (Donut Chart)
                    </Typography>
                    <Chart
                      type="donut"
                      series={donutSeries}
                      options={donutOptions}
                      height={280}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* SECTION 11: CUSTOM CHIPS & BADGES */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 'var(--radius-lg, 12px)' }}>
              <Typography variant="h6" fontWeight={700} mb={1}>
                11. Custom Chips (<code>LiveSyncChip</code> & <code>PriorityAlertChip</code>)
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Domain-specific alert chips for priority levels and live synchronization status.
              </Typography>

              <Stack spacing={4}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={2}>Live Sync Chip:</Typography>
                  <LiveSyncChip />
                </Box>
                
                <Divider />

                <Box>
                  <Typography variant="subtitle2" color="text.secondary" mb={2}>Priority Alert Chips:</Typography>
                  <Stack direction="row" spacing={3} alignItems="center">
                    <PriorityAlertChip priority="CRITICAL" />
                    <PriorityAlertChip priority="HIGH" />
                    <PriorityAlertChip priority="MEDIUM" />
                     <PriorityAlertChip priority="LOW" />
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* SECTION 12: DYNAMIC TABLE & FRONTEND LIVESYNC */}
          <Grid item xs={12}>
            <FrontendLiveTableShowcase />
          </Grid>

        </Grid>
      </Container>
    </Box>
  );
}

export default DesignSystemShowcase;