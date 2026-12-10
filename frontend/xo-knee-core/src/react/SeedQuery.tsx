/**
 * SeedQuery Component
 * 
 * Initializes React Query cache with default seed data before rendering children.
 */

import { PropsWithChildren, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ModuleCategory } from '@xo-knee/shared-ui';
import {
  seedModuleCategories,
  seedUserProfile,
  seedModuleStats,
} from '@xo-knee/shared-ui';

export const SEED_QUERY_KEYS = {
  modules: ['modules'] as const,
  categories: ['categories'] as const,
  user: ['user'] as const,
  stats: ['stats'] as const,
  category: (id: string) => ['category', id] as const,
};

export function SeedQuery({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();

  useMemo(() => {
    queryClient.setDefaultOptions({
      queries: {
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        retry: 3,
        retryDelay: (retryAttempt: number) => retryAttempt * 300,
        staleTime: Number.MAX_SAFE_INTEGER,
      },
    });
  }, [queryClient]);

  useMemo(() => {
    const categoriesState = queryClient.getQueryState(SEED_QUERY_KEYS.categories);
    if (!categoriesState?.data) {
      queryClient.setQueryData<ModuleCategory[]>(
        SEED_QUERY_KEYS.categories,
        seedModuleCategories
      );
    }
  }, [queryClient]);

  useMemo(() => {
    const userState = queryClient.getQueryState(SEED_QUERY_KEYS.user);
    if (!userState?.data) {
      queryClient.setQueryData(
        SEED_QUERY_KEYS.user,
        seedUserProfile
      );
    }
  }, [queryClient]);

  useMemo(() => {
    const statsState = queryClient.getQueryState(SEED_QUERY_KEYS.stats);
    if (!statsState?.data) {
      queryClient.setQueryData(
        SEED_QUERY_KEYS.stats,
        seedModuleStats
      );
    }
  }, [queryClient]);

  const { data: categories = [] } = useQuery<ModuleCategory[]>({
    queryKey: SEED_QUERY_KEYS.categories,
    queryFn: () => Promise.resolve(seedModuleCategories),
  });

  const { data: user } = useQuery({
    queryKey: SEED_QUERY_KEYS.user,
    queryFn: () => Promise.resolve(seedUserProfile),
  });

  const { data: stats } = useQuery({
    queryKey: SEED_QUERY_KEYS.stats,
    queryFn: () => Promise.resolve(seedModuleStats),
  });

  if (!categories || categories.length === 0 || !user || !stats) {
    return null;
  }

  return children;
}

export default SeedQuery;
