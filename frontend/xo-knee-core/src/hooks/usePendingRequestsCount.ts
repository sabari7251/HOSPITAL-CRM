/**
 * usePendingRequestsCount
 *
 * Lightweight poller for the number of PENDING module access requests routed to
 * the current user (approver). Used to badge the "Requests" sidebar item.
 * Returns 0 for users who have none / aren't approvers.
 * 
 * Only fetches AFTER user is authenticated (to avoid "No authenticated user" errors).
 */

import { useEffect, useState } from 'react';
import { useAuth } from '@xo-knee/host-config';
import { useModuleRequests } from './useModuleRequests';

export function usePendingRequestsCount(pollMs = 60000): number {
  const { user: authUser } = useAuth();
  const { listIncoming } = useModuleRequests();
  const [count, setCount] = useState(0);

  useEffect(() => {
    // Only fetch if user is authenticated
    if (!authUser) {
      setCount(0);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const rows = await listIncoming('PENDING');
        if (active) setCount(rows.length);
      } catch {
        if (active) setCount(0);
      }
    };
    load();
    if (pollMs <= 0) return;
    const timer = setInterval(load, pollMs);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [authUser, listIncoming, pollMs]);

  return count;
}

export default usePendingRequestsCount;
