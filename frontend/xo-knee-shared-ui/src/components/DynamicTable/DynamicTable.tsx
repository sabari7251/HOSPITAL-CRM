import React, { useMemo, useState } from 'react';
import {
  Box, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormControlLabel, MenuItem, Paper, Stack, Switch,
  TextField, Typography,
} from '@mui/material';
import { Download, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '../Button';
import { DataTable, type DataTableColumn } from '../DataTable';
import { StatusBadge } from '../StatusBadge';
import { TableActions } from '../TableActions';
import type { DynamicField, DynamicRow } from './DynamicTable.types';
import { useLiveSync } from './LiveSyncStorage/useLiveSync';

type StatusTone = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface DynamicTableProps {
  title: string;
  namespace: string;
  fields: readonly DynamicField[];
  intervalMs?: number;
  initialCount?: number;
  /** Optional status column; any string values work. No domain logic in this component. */
  statusFieldKey?: string;
  statusTones?: Record<string, StatusTone>;
}

function displayField(row: DynamicRow, field: DynamicField): string {
  const raw = row[field.key];
  if (raw == null) return '—';
  if (field.format === 'date' || field.kind === 'date') {
    const date = new Date(`${String(raw)}T12:00:00`);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString(undefined, {
        day: '2-digit', month: 'short', year: 'numeric',
      });
    }
  }
  return String(raw);
}

function csvEscape(value: string | number): string {
  const original = String(value);
  // Prevent CSV formula evaluation when opened in spreadsheet applications.
  const safe = /^[\s]*[=+\-@\t\r]/.test(original) ? `'${original}` : original;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** UI-only reusable table. Caller owns vocabulary, semantics, and status colors. */
export function DynamicTable({
  title, namespace, fields, intervalMs = 5000, initialCount = 8,
  statusFieldKey, statusTones = {},
}: DynamicTableProps) {
  const { rows, running, setRunning, addRow, removeRow, updateRow, clearRows, reload } =
    useLiveSync({ namespace, fields, intervalMs, initialCount });

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sortKey, setSortKey] = useState('');
  const [descending, setDescending] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [details, setDetails] = useState<DynamicRow | null>(null);
  const [editor, setEditor] = useState<DynamicRow | null>(null);
  const [toDelete, setToDelete] = useState<DynamicRow | null>(null);

  const visibleFields = useMemo(() => fields.filter((field) => !field.hidden), [fields]);
  const editableFields = useMemo(
    () => visibleFields.filter((field) =>
      field.kind === 'choice' || field.kind === 'number' || field.kind === 'date'
    ),
    [visibleFields]
  );
  const availableStatuses = useMemo(
    () => statusFieldKey
      ? [...new Set(rows.map((row) => String(row[statusFieldKey] ?? '')))]
          .filter(Boolean).sort()
      : [],
    [rows, statusFieldKey]
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const data = rows.filter((row) =>
      (!term || visibleFields.some((field) =>
        String(row[field.key] ?? '').toLowerCase().includes(term)
      )) &&
      (status === 'all' || !statusFieldKey || row[statusFieldKey] === status)
    );

    return data.sort((left, right) => {
      // Default: most recently created at top.
      if (!sortKey) {
        return Number(right._createdAt ?? 0) - Number(left._createdAt ?? 0);
      }
      const a = left[sortKey];
      const b = right[sortKey];
      const result = typeof a === 'number' && typeof b === 'number'
        ? a - b
        : String(a ?? '').localeCompare(String(b ?? ''), undefined, {
            numeric: true, sensitivity: 'base',
          });
      return descending ? -result : result;
    });
  }, [rows, query, visibleFields, status, statusFieldKey, sortKey, descending]);

  const safePage = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
  const shown = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const tableColumns: DataTableColumn<DynamicRow>[] = useMemo(() => [
    ...visibleFields.map((field): DataTableColumn<DynamicRow> => ({
      key: field.key,
      header: field.header,
      render: (row) => statusFieldKey === field.key
        ? <StatusBadge
            label={displayField(row, field)}
            tone={statusTones[String(row[field.key] ?? '')] ?? 'default'}
          />
        : <Typography variant="body2" fontWeight={field.kind === 'reference' ? 600 : 400}>
            {displayField(row, field)}
          </Typography>,
    })),
    {
      key: '__actions', header: 'ACTIONS', align: 'right', width: 75,
      render: (row) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <TableActions
            variant="menu"
            onView={() => setDetails(row)}
            onEdit={editableFields.length ? () => setEditor({ ...row }) : undefined}
            onDelete={() => setToDelete(row)}
          />
        </Box>
      ),
    },
  ], [visibleFields, statusFieldKey, statusTones, editableFields.length]);

  const exportCsv = () => {
    const content = [
      visibleFields.map((field) => csvEscape(field.header)).join(','),
      ...filtered.map((row) => visibleFields.map((field) =>
        csvEscape(displayField(row, field))
      ).join(',')),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', content], {
      type: 'text/csv;charset=utf-8',
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${namespace}-simulated.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const saveEdit = () => {
    if (!editor) return;
    const updated = { ...editor };
    // Rebuild calculated fields (e.g. stock status and appointment date).
    for (const field of fields) {
      if (field.kind === 'computed') updated[field.key] = field.compute(updated);
    }
    updateRow(editor.id, updated);
    setEditor(null);
  };

  return (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }} gap={1.5}>
        <Box>
          <Typography variant="h6" fontWeight={700}>{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            Auto-generated simulated records · Stored locally in this browser
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip label={`${rows.length} records`} variant="outlined" />
          <Chip label={running ? 'GENERATION ACTIVE' : 'PAUSED'}
            color={running ? 'success' : 'default'} size="small" variant="outlined" />
        </Stack>
      </Stack>

      {statusFieldKey && availableStatuses.length > 0 && (
        <Stack direction="row" gap={1} flexWrap="wrap" useFlexGap>
          {availableStatuses.map((item) => (
            <Chip key={item} size="small" variant="outlined"
              label={`${item}: ${rows.filter((row) => row[statusFieldKey] === item).length}`}
            />
          ))}
        </Stack>
      )}

      <Stack direction={{ xs: 'column', lg: 'row' }} gap={1.5}
        alignItems={{ xs: 'stretch', lg: 'center' }}>
        <TextField size="small" label="Search records" value={query}
          onChange={(event) => { setQuery(event.target.value); setPage(0); }}
          sx={{ flex: 1, minWidth: 160 }} />
        {statusFieldKey && (
          <TextField select size="small" label="Filter status" value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(0); }}
            sx={{ minWidth: 150 }}>
            <MenuItem value="all">All statuses</MenuItem>
            {availableStatuses.map((item) => (
              <MenuItem value={item} key={item}>{item}</MenuItem>
            ))}
          </TextField>
        )}
        <TextField select size="small" label="Sort by" value={sortKey}
          onChange={(event) => { setSortKey(event.target.value); setPage(0); }}
          sx={{ minWidth: 155 }}>
          <MenuItem value="">Newest first</MenuItem>
          {visibleFields.map((field) => (
            <MenuItem key={field.key} value={field.key}>{field.header}</MenuItem>
          ))}
        </TextField>
        <Button variant="outlined" disabled={!sortKey}
          onClick={() => setDescending((current) => !current)}>
          {descending ? 'Descending' : 'Ascending'}
        </Button>
        <Button variant="outlined" startIcon={<Download size={16} />}
          onClick={exportCsv} disabled={!filtered.length}>
          Export CSV
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }} gap={1.5}>
        <FormControlLabel
          control={<Switch checked={running} onChange={(_, checked) => setRunning(checked)} />}
          label="Generate records automatically"
        />
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />}
            onClick={reload}>Reload saved</Button>
          <Button variant="outlined" color="error" startIcon={<Trash2 size={16} />}
            onClick={clearRows} disabled={!rows.length}>Clear records</Button>
          <Button variant="contained" startIcon={<Plus size={16} />}
            onClick={addRow}>Generate record</Button>
        </Stack>
      </Stack>

      <Box sx={{ minWidth: 0, '& .MuiTableContainer-root': { overflowX: 'auto' },
        '& .MuiTable-root': { minWidth: 760 },
        '& .MuiTableCell-head': { fontWeight: 700, bgcolor: '#f8fafc', whiteSpace: 'nowrap' },
      }}>
        <DataTable
          columns={tableColumns}
          rows={shown}
          rowKey={(row) => row.id}
          emptyTitle="No matching simulated records"
          emptyDescription="Generate a record or adjust the search and status filters."
          pagination={filtered.length > 0 ? {
            page: safePage,
            pageSize,
            total: filtered.length,
            onPageChange: setPage,
            onPageSizeChange: (next) => { setPageSize(next); setPage(0); },
          } : undefined}
        />
      </Box>
      <Typography variant="caption" color="text.secondary" textAlign="right">
        {filtered.length} matching records · Simulation, not actual healthcare information
      </Typography>

      <Dialog open={details !== null} onClose={() => setDetails(null)} fullWidth maxWidth="sm">
        <DialogTitle>Simulated record details</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1.5}>
            {details && visibleFields.map((field) => (
              <Stack direction="row" key={field.key} justifyContent="space-between" gap={2}>
                <Typography variant="body2" color="text.secondary">{field.header}</Typography>
                <Typography variant="body2" textAlign="right" fontWeight={600}>
                  {displayField(details, field)}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions><Button onClick={() => setDetails(null)}>Close</Button></DialogActions>
      </Dialog>

      <Dialog open={editor !== null} onClose={() => setEditor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Edit simulated record</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {editor && editableFields.map((field) =>
              field.kind === 'choice' ? (
                <TextField key={field.key} select fullWidth size="small" label={field.header}
                  value={editor[field.key] ?? ''}
                  onChange={(event) => setEditor((previous) =>
                    previous ? { ...previous, [field.key]: event.target.value } : previous
                  )}>
                  {field.choices.map((choice) => (
                    <MenuItem key={choice} value={choice}>{choice}</MenuItem>
                  ))}
                </TextField>
              ) : (
                <TextField key={field.key} fullWidth size="small" label={field.header}
                  type={field.kind === 'number' ? 'number' : 'date'}
                  InputLabelProps={field.kind === 'date' ? { shrink: true } : undefined}
                  inputProps={field.kind === 'number' ? { min: field.min, max: field.max, step: 1 } : undefined}
                  value={editor[field.key] ?? ''}
                  onChange={(event) => setEditor((previous) =>
                    previous ? {
                      ...previous,
                      [field.key]: field.kind === 'number'
                        ? Number(event.target.value) : event.target.value,
                    } : previous
                  )}
                />
              )
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setEditor(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveEdit}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={toDelete !== null} onClose={() => setToDelete(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete simulated record?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">This deletes only the locally generated record.</Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={() => {
            if (toDelete) removeRow(toDelete.id);
            setToDelete(null);
          }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
