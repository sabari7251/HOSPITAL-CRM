/**
 * Navigation Type Definitions
 *
 * Scalable TypeScript types for the Healthcare ERP sidebar navigation
 * allowing for dynamic category management
 */
/**
 * Helper to flatten navigation for route lookups
 */
export function flattenNavigation(categories) {
    const flattened = [];
    categories.forEach((category) => {
        // Add category itself (optional)
        if (category.icon) {
            flattened.push({
                id: category.id,
                label: category.label,
                icon: category.icon,
                categoryId: category.id,
                categoryLabel: category.label,
                level: 'category',
            });
        }
        // Add all modules in category
        category.modules.forEach((module) => {
            flattened.push({
                id: module.id,
                label: module.label,
                icon: module.icon,
                route: module.route,
                categoryId: category.id,
                categoryLabel: category.label,
                level: 'module',
            });
        });
    });
    return flattened;
}
/**
 * Find navigation item by route
 */
export function findItemByRoute(categories, route) {
    const flattened = flattenNavigation(categories);
    return flattened.find((item) => item.route === route);
}
/**
 * Find category by ID
 */
export function findCategoryById(categories, categoryId) {
    return categories.find((cat) => cat.id === categoryId);
}
/**
 * Find module by ID
 */
export function findModuleById(categories, moduleId) {
    for (const category of categories) {
        const module = category.modules.find((m) => m.id === moduleId);
        if (module)
            return module;
    }
    return undefined;
}
/**
 * Get all modules across all categories
 */
export function getAllModules(categories) {
    return categories.flatMap((cat) => cat.modules);
}
/**
 * Get all modules in a specific category
 */
export function getModulesByCategory(categories, categoryId) {
    const category = findCategoryById(categories, categoryId);
    return category?.modules ?? [];
}
//# sourceMappingURL=navigation.types.js.map