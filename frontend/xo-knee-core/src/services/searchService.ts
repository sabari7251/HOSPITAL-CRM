/**
 * Search Service
 * 
 * Handles searching modules by code, name, or description
 * Uses seed data as fallback when API is not available
 */

import { fetchAllModules, fetchModuleCategories } from './moduleService';
import type { ModuleDataItem, SeedModuleCategory } from '@xo-knee/shared-ui';

export interface SearchResult {
  module: ModuleDataItem;
  category: SeedModuleCategory;
  matchType: 'code' | 'name' | 'description'; // Which field matched
  matchScore: number; // Higher = better match (0-100)
}

/**
 * Search modules by query string
 * Searches across code, name, and description
 * 
 * @param query - Search query string
 * @returns Array of search results sorted by relevance
 */
export async function searchModules(query: string): Promise<SearchResult[]> {
  if (!query || query.trim().length === 0) {
    return [];
  }

  try {
    const [modules, categories] = await Promise.all([
      fetchAllModules(),
      fetchModuleCategories(),
    ]);

    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase().trim();

    modules.forEach((module) => {
      const codeLower = module.code?.toLowerCase() || '';
      const nameLower = module.label?.toLowerCase() || '';
      const descriptionLower = module.description?.toLowerCase() || '';

      // Find the category for this module
      const category = categories.find((cat) =>
        cat.modules.some((m) => m.id === module.id)
      );

      if (!category) return;

      let matchType: 'code' | 'name' | 'description' | null = null;
      let matchScore = 0;

      // Check code match (highest priority - exact or starts with)
      if (codeLower.includes(queryLower)) {
        if (codeLower.startsWith(queryLower)) {
          matchType = 'code';
          matchScore = 100; // Exact code match
        } else {
          matchType = 'code';
          matchScore = 90; // Code contains query
        }
      }

      // Check name match (medium priority - if no code match)
      if (matchScore === 0 && nameLower.includes(queryLower)) {
        if (nameLower.startsWith(queryLower)) {
          matchType = 'name';
          matchScore = 80; // Starts with query
        } else {
          matchType = 'name';
          matchScore = 70; // Contains query
        }
      }

      // Check description match (lower priority - if no code/name match)
      if (matchScore === 0 && descriptionLower.includes(queryLower)) {
        matchType = 'description';
        matchScore = 50; // Contains in description
      }

      // Add result if any match found
      if (matchType && matchScore > 0) {
        results.push({
          module,
          category,
          matchType,
          matchScore,
        });
      }
    });

    // Sort by match score (descending) and then by module name
    return results.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return a.module.label.localeCompare(b.module.label);
    });
  } catch (error) {
    console.error('Error searching modules:', error);
    return [];
  }
}

/**
 * Get all modules for fallback when search is empty
 * 
 * @returns Array of all modules with categories
 */
export async function getAllModulesWithCategories(): Promise<SearchResult[]> {
  try {
    const [modules, categories] = await Promise.all([
      fetchAllModules(),
      fetchModuleCategories(),
    ]);

    return modules.map((module) => {
      const category = categories.find((cat) =>
        cat.modules.some((m) => m.id === module.id)
      )!;

      return {
        module,
        category,
        matchType: 'name' as const,
        matchScore: 0,
      };
    });
  } catch (error) {
    console.error('Error fetching all modules:', error);
    return [];
  }
}

export default {
  searchModules,
  getAllModulesWithCategories,
};
