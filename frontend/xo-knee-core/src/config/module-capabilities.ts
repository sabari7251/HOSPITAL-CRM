/**
 * Per-module capabilities.
 *
 * A capability is a fine-grained permission WITHIN a module (view / create /
 * edit / delete / export). These are what a MODULE_ADMIN holds fully (all, and
 * non-editable) and what a MODULE_ADMIN grants selectively to a MODULE_USER.
 *
 * Values match the backend UserRole.capabilities tokens
 * (read/write/delete/export) — we map view->read, create/edit->write (kept
 * distinct in the UI for clarity), delete->delete, export->export. Enforcement
 * is added per module as each module's features are built.
 *
 * Only Billing & Finance is fully specified now (the module being built);
 * other modules fall back to DEFAULT_CAPABILITIES until they're developed.
 */

export interface ModuleCapability {
  /** Stable key stored/sent to the backend. */
  key: string;
  /** Human label for the checkbox. */
  label: string;
  /** Short helper text. */
  description?: string;
}

export const DEFAULT_CAPABILITIES: ModuleCapability[] = [
  { key: 'view', label: 'View', description: 'Read/list records' },
  { key: 'create', label: 'Create', description: 'Add new records' },
  { key: 'edit', label: 'Edit', description: 'Modify existing records' },
  { key: 'delete', label: 'Delete', description: 'Cancel / remove records' },
  { key: 'export', label: 'Export', description: 'Download / export reports' },
];

/**
 * Capabilities per module id (module id = MODULES_CONFIG id, e.g.
 * "billing-finance"). Add entries here as modules are built.
 */
export const MODULE_CAPABILITIES: Record<string, ModuleCapability[]> = {
  'billing-finance': [
    { key: 'view', label: 'View', description: 'View invoices, payments and catalog' },
    { key: 'create', label: 'Create', description: 'Create invoices, record payments, add catalog items' },
    { key: 'edit', label: 'Edit', description: 'Edit drafts, issue invoices, update catalog' },
    { key: 'delete', label: 'Delete', description: 'Cancel invoices, refunds, disable catalog items' },
    { key: 'export', label: 'Export', description: 'Export invoices and financial reports' },
  ],
};

/** Capabilities for a module id (falls back to the default set). */
export function getModuleCapabilities(moduleId: string): ModuleCapability[] {
  return MODULE_CAPABILITIES[moduleId] || DEFAULT_CAPABILITIES;
}

/** All capability keys for a module. */
export function getModuleCapabilityKeys(moduleId: string): string[] {
  return getModuleCapabilities(moduleId).map((c) => c.key);
}
