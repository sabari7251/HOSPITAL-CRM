/**
 * Module Service
 * 
 * Handles fetching module data from API with fallback to seed data.
 * When API is ready, only the fetch URL and error handling needs to be updated.
 * All consumers of this service will automatically use real data without code changes.
 */

import { seedModuleCategories, getAllSeedModules, seedUserProfile, type ModuleDataItem, type SeedModuleCategory, type UserProfile } from '@xo-knee/shared-ui';

/**
 * API Configuration - Update these when API is ready
 */
const API_CONFIG = {
  baseUrl: typeof window !== 'undefined' && (window as any).__API_URL ? 
    (window as any).__API_URL : 
    (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL ? 
      process.env.REACT_APP_API_URL : 
      'http://localhost:3000/api'),
  endpoints: {
    modules: '/modules',
    categories: '/categories',
  },
  timeout: 5000, // 5 second timeout before falling back to seed data
  useSeeding: true, // Set to false when API is in production
};

/**
 * Fetch module categories with fallback to seed data
 * 
 * @returns Promise resolving to module categories array
 */
export async function fetchModuleCategories(): Promise<SeedModuleCategory[]> {
  // If seeding is enabled, skip API and use seed data
  if (API_CONFIG.useSeeding) {
    console.log('Using seed data for module categories');
    return seedModuleCategories;
  }

  try {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.categories}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: SeedModuleCategory[] = await response.json();
    console.log('Fetched module categories from API');
    return data;
  } catch (error) {
    console.error('Error fetching module categories, falling back to seed data:', error);
    return seedModuleCategories;
  }
}

/**
 * Fetch all modules (flattened) with fallback to seed data
 * 
 * @returns Promise resolving to modules array
 */
export async function fetchAllModules(): Promise<ModuleDataItem[]> {
  // If seeding is enabled, skip API and use seed data
  if (API_CONFIG.useSeeding) {
    console.log('Using seed data for all modules');
    return getAllSeedModules();
  }

  try {
    const response = await fetch(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.modules}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: ModuleDataItem[] = await response.json();
    console.log('Fetched all modules from API');
    return data;
  } catch (error) {
    console.error('Error fetching all modules, falling back to seed data:', error);
    return getAllSeedModules();
  }
}

/**
 * Fetch user profile with fallback to seed data
 * 
 * @returns Promise resolving to user profile
 */
export async function fetchUserProfile(): Promise<UserProfile> {
  // If seeding is enabled, skip API and use seed data
  if (API_CONFIG.useSeeding) {
    console.log('Using seed data for user profile');
    return seedUserProfile;
  }

  try {
    const response = await fetch(
      `${API_CONFIG.baseUrl}/user/profile`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: UserProfile = await response.json();
    console.log('Fetched user profile from API');
    return data;
  } catch (error) {
    console.error('Error fetching user profile, falling back to seed data:', error);
    return seedUserProfile;
  }
}

/**
 * Fetch modules by category ID
 * 
 * @param categoryId - The category ID to fetch modules for
 * @returns Promise resolving to modules array for the category
 */
export async function fetchModulesByCategory(categoryId: string): Promise<ModuleDataItem[]> {
  const categories = await fetchModuleCategories();
  const category = categories.find((cat) => cat.id === categoryId);
  return category?.modules ?? [];
}

/**
 * Find module by ID
 * 
 * @param moduleId - The module ID to find
 * @returns Promise resolving to the module or undefined
 */
export async function findModuleById(moduleId: string): Promise<ModuleDataItem | undefined> {
  const modules = await fetchAllModules();
  return modules.find((m) => m.id === moduleId);
}

/**
 * Get API configuration status
 * 
 * @returns Configuration object with current settings
 */
export function getApiConfig() {
  return {
    ...API_CONFIG,
    isUsingSeeding: API_CONFIG.useSeeding,
    apiUrl: API_CONFIG.baseUrl,
  };
}

export default {
  fetchModuleCategories,
  fetchAllModules,
  fetchModulesByCategory,
  findModuleById,
  fetchUserProfile,
  getApiConfig,
};
