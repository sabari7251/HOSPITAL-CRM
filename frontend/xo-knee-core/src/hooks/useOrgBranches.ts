/**
 * useOrgBranches
 *
 * Loads the current organization's billing branches (id + name) so user forms
 * can assign a user to the branch they work under. Branches live in the org's
 * metadata.billing.branches (see TenantAdmin/clients/types/billing.ts).
 */

import { useEffect, useState } from 'react';
import { useRole } from './useRole';
import { useOrganizations } from './useOrganizations';

export interface OrgBranchOption {
  id: string;
  name: string;
  isDefault: boolean;
}

export function useOrgBranches(): {
  branches: OrgBranchOption[];
  defaultBranchId: string | null;
  loading: boolean;
} {
  const { user } = useRole();
  const { fetchOrganization } = useOrganizations();
  const orgId = user?.organization?.id;

  const [branches, setBranches] = useState<OrgBranchOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;
    setLoading(true);
    fetchOrganization(orgId)
      .then((org) => {
        if (cancelled) return;
        const metadata = (org?.metadata ?? {}) as Record<string, unknown>;
        const rawBilling = (metadata.billing ?? {}) as Record<string, unknown>;
        const branchesRaw = Array.isArray(rawBilling.branches) ? rawBilling.branches : [];
        const opts = branchesRaw
          .filter((b: any) => b && (b.id || b.name))
          .map((b: any) => ({
            id: String(b.id || b.name),
            name: String(b.name || b.id),
            isDefault: Boolean(b.isDefault),
          }));
        setBranches(opts);
      })
      .catch(() => {
        if (!cancelled) setBranches([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId]);

  const defaultBranchId = branches.find((b) => b.isDefault)?.id || null;

  return { branches, defaultBranchId, loading };
}

export default useOrgBranches;
