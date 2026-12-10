/**
 * Role and permission type definitions
 */

export type RoleType = 'super_admin' | 'tenant_admin' | 'module_admin' | 'staff' | 'user';

export type ModulePermission = 'read' | 'write' | 'delete' | 'approve' | 'manage';

export interface RoleDefinition {
  type: RoleType;
  permissions: Record<string, ModulePermission[]>;
}
