import { useCallback, useEffect, useState } from 'react';
import type { DynamicField, DynamicRow } from '../DynamicTable.types';
import { generateRow, generateRows } from '../LiveSyncGenerator/generateRows';

export interface LiveSyncOptions {
  namespace: string;
  fields: readonly DynamicField[];
  initialCount?: number;
  intervalMs?: number;
  maxRows?: number;
}

/** Browser-local simulation, NOT an API, database, or multi-user sync service. */
export function useLiveSync({
  namespace,
  fields,
  initialCount = 8,
  intervalMs = 5000,
  maxRows = 120,
}: LiveSyncOptions) {
  const storageKey = `xo-knees:generated-table:${namespace}`;

  // Ignore older locally saved rows when the configured schema has changed.
  const validRows = useCallback((value: unknown): DynamicRow[] | null => {
    if (!Array.isArray(value)) return null;
    const valid = value.every((item: unknown) => {
      if (typeof item !== 'object' || item === null) return false;
      const record = item as Record<string, unknown>;
      if (typeof record.id !== 'string') return false;
      return fields.every((field) => {
        const cell = record[field.key];
        if (cell == null) return false;
        if (field.kind === 'reference') {
          const normalizedPrefix = field.prefix.trim().toUpperCase()
            .replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '');
          return typeof cell === 'string' && cell.startsWith(`${normalizedPrefix}-`);
        }
        return typeof cell === 'string' || typeof cell === 'number';
      });
    });
    return valid ? value as DynamicRow[] : null;
  }, [fields]);

  const readStorage = useCallback((): DynamicRow[] | null => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (stored === null) return null;
      const value: unknown = JSON.parse(stored);
      return validRows(value);
    } catch {
      return null;
    }
  }, [storageKey, validRows]);

  const [rows, setRows] = useState<DynamicRow[]>(
    () => readStorage() ?? generateRows(fields, Math.min(initialCount, maxRows))
  );
  const [running, setRunning] = useState(true);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(rows));
    } catch {
      // The table still works in memory if storage is unavailable.
    }
  }, [rows, storageKey]);

  // Receive changes made in a different tab under the same origin.
  useEffect(() => {
    const receive = (event: StorageEvent) => {
      if (event.key !== storageKey || event.newValue === null) return;
      try {
        const data: unknown = JSON.parse(event.newValue);
        const valid = validRows(data);
        if (valid === null) return;
        setRows((previous) => JSON.stringify(previous) === JSON.stringify(valid) ? previous : valid);
      } catch {
        // Ignore malformed external changes.
      }
    };
    window.addEventListener('storage', receive);
    return () => window.removeEventListener('storage', receive);
  }, [storageKey, validRows]);

  useEffect(() => {
    if (!running || intervalMs <= 0 || fields.length === 0) return;
    const timer = window.setInterval(() => {
      setRows((previous) => [generateRow(fields), ...previous].slice(0, maxRows));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [fields, intervalMs, maxRows, running]);

  const addRow = useCallback(() => {
    if (fields.length === 0) return;
    setRows((previous) => [generateRow(fields), ...previous].slice(0, maxRows));
  }, [fields, maxRows]);

  const removeRow = useCallback((id: string) => {
    setRows((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const updateRow = useCallback((id: string, changes: Partial<DynamicRow>) => {
    setRows((previous) => previous.map((item) =>
      item.id === id ? { ...item, ...changes, id: item.id } : item
    ));
  }, []);

  const clearRows = useCallback(() => setRows([]), []);
  const reload = useCallback(() => {
    const saved = readStorage();
    if (saved !== null) setRows(saved);
  }, [readStorage]);

  return {
    rows, running, setRunning, addRow, removeRow, updateRow, clearRows, reload,
  };
}
