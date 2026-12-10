/**
 * Styling Utilities
 * Helper functions for theme and styling operations
 */

/**
 * Convert RGB channel string to CSS rgba value
 * @param channel - RGB channel string (e.g., "255, 255, 255")
 * @param alpha - Alpha/opacity value (0-1)
 * @returns CSS rgba string
 */
export function varAlpha(channel: string, alpha: number): string {
  return `rgba(${channel}, ${alpha})`;
}

/**
 * Alternative version for simpler RGB values
 */
export function rgba(r: number, g: number, b: number, a: number): string {
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
