/**
 * useModules Hook
 * 
 * Fetches active modules from the healthcare ERP API
 * Falls back to seed data if API is unavailable
 * Filters modules based on user entitlements
 */

import { useMemo } from 'react';
import type { NavigationModule, ModuleCategory } from '../types/navigation.types';
import { useFetcher } from './useFetcher';
import { useDataQuery } from './useDataQuery';
import { getAllSeedModules, seedModuleCategories } from '../data/seedQuery';

/**
 * Fetches and returns active modules with user entitlements applied
 * 
 * @returns Array of modules filtered by user permissions
 * 
 * @example
 * ```tsx
 * function ModuleGrid() {
 *   const modules = useModules();
 *   return modules.map(module => <ModuleCard key={module.id} module={module} />);
 * }
 * ```
 */
export function useModules(): NavigationModule[] {
  const fetcher = useFetcher({ service: 'healthcare_erp' });

  const { data: moduleList = [] } = useDataQuery(
    ['modules'],
    () => fetcher.json<NavigationModule[]>('./api/modules/active/'),
    {
      enabled: true,
      staleTime: Infinity,
      suspense: true,
      structuralSharing: true,
      notifyOnChangeProps: ['data'],
      fallbackData: getAllSeedModules(), // Falls back to seed data
      retry: 2,
      retryDelay: 1000,
    },
  );

  const modules = useMemo(() => {
    return [...moduleList].sort((a, b) => a.label?.localeCompare(b.label));
  }, [moduleList]);

  return modules;
}

/**
 * Fetches and returns module categories with nested modules
 * 
 * @returns Array of module categories
 * 
 * @example
 * ```tsx
 * function Sidebar() {
 *   const categories = useModuleCategories();
 *   return categories.map(cat => (
 *     <CategorySection key={cat.id} category={cat} />
 *   ));
 * }
 * ```
 */
export function useModuleCategories(): ModuleCategory[] {
  const fetcher = useFetcher({ service: 'healthcare_erp' });

  const { data: categories = [] } = useDataQuery(
    ['moduleCategories'],
    () => fetcher.json<ModuleCategory[]>('./api/modules/categories/'),
    {
      enabled: true,
      staleTime: Infinity,
      suspense: true,
      structuralSharing: true,
      notifyOnChangeProps: ['data'],
      fallbackData: seedModuleCategories,
      retry: 2,
      retryDelay: 1000,
    },
  );

  const sorted = useMemo(() => {
    return [...categories]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((cat) => ({
        ...cat,
        modules: [...cat.modules].sort((a, b) => a.label?.localeCompare(b.label)),
      }));
  }, [categories]);

  return sorted;
}

/**
 * Finds a single module by ID
 * 
 * @param moduleId - Module identifier
 * @returns Module or undefined if not found
 * 
 * @example
 * ```tsx
 * function ModuleDetail({ moduleId }) {
 *   const module = useModuleById(moduleId);
 *   return <ModuleInfo module={module} />;
 * }
 * ```
 */
export function useModuleById(moduleId: string): NavigationModule | undefined {
  const modules = useModules();
  return useMemo(
    () => modules.find((m) => m.id === moduleId),
    [modules, moduleId],
  );
}

/**
 * Gets modules by category ID
 * 
 * @param categoryId - Category identifier
 * @returns Array of modules in the category
 * 
 * @example
 * ```tsx
 * function CategoryModules({ categoryId }) {
 *   const modules = useModulesByCategory(categoryId);
 *   return modules.map(m => <ModuleCard key={m.id} module={m} />);
 * }
 * ```
 */
export function useModulesByCategory(categoryId: string): NavigationModule[] {
  const categories = useModuleCategories();
  return useMemo(() => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.modules ?? [];
  }, [categories, categoryId]);
}
