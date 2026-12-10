/**
 * MFE Load Tracker Utility
 * Tracks Micro Frontend loading times and sends metrics
 * 
 * @module utils/mfeLoadTracker
 */

import { performanceMonitor } from '../services/PerformanceMonitor';

/**
 * Start tracking an MFE load
 * Returns a function to call when load is complete
 * 
 * Usage:
 * ```typescript
 * import { trackMFELoadStart } from '@xo-knee/core';
 * 
 * function LoadMFE({ mfeName }) {
 *   const stopTracking = trackMFELoadStart(mfeName);
 *   
 *   useEffect(() => {
 *     // Load MFE...
 *     import(mfeName).then(() => {
 *       stopTracking();
 *     });
 *   }, [mfeName]);
 * }
 * ```
 */
export function trackMFELoadStart(mfeName: string): () => void {
  const startTime = performance.now();

  return () => {
    const loadTime = performance.now() - startTime;
    performanceMonitor.recordMFELoadTime(mfeName, loadTime);

    // Log long MFE loads (> 3 seconds)
    if (loadTime > 3000) {
      console.warn(`Slow MFE load: ${mfeName} took ${loadTime.toFixed(0)}ms`);
    }
  };
}

/**
 * Track MFE load time directly
 * 
 * Usage:
 * ```typescript
 * const loadTime = await measureMFELoad(mfeName);
 * ```
 */
export async function measureMFELoad<T>(
  mfeName: string,
  loadFn: () => Promise<T>
): Promise<T> {
  const startTime = performance.now();

  try {
    const result = await loadFn();
    const loadTime = performance.now() - startTime;
    performanceMonitor.recordMFELoadTime(mfeName, loadTime);
    return result;
  } catch (error) {
    const loadTime = performance.now() - startTime;
    performanceMonitor.recordMFELoadTime(mfeName, loadTime);
    throw error;
  }
}

/**
 * Batch track multiple MFE loads
 * 
 * Usage:
 * ```typescript
 * const mfes = ['mfe1', 'mfe2', 'mfe3'];
 * await trackMFEBatchLoad(mfes, (mfe) => import(mfe));
 * ```
 */
export async function trackMFEBatchLoad(
  mfes: string[],
  loadFn: (mfe: string) => Promise<any>
): Promise<Map<string, { success: boolean; loadTime: number; error?: Error }>> {
  const results = new Map<string, { success: boolean; loadTime: number; error?: Error }>();

  for (const mfe of mfes) {
    const startTime = performance.now();

    try {
      await loadFn(mfe);
      const loadTime = performance.now() - startTime;
      performanceMonitor.recordMFELoadTime(mfe, loadTime);
      results.set(mfe, { success: true, loadTime });
    } catch (error) {
      const loadTime = performance.now() - startTime;
      performanceMonitor.recordMFELoadTime(mfe, loadTime);
      results.set(mfe, {
        success: false,
        loadTime,
        error: error instanceof Error ? error : new Error(String(error)),
      });
    }
  }

  return results;
}

/**
 * Get MFE loading statistics
 * 
 * Returns average load time, fastest, slowest MFEs
 */
export function getMFELoadStats(): {
  totalMFEs: number;
  averageLoadTime: number;
  fastestMFE: { name: string; loadTime: number } | null;
  slowestMFE: { name: string; loadTime: number } | null;
} {
  const metrics = performanceMonitor.getMetrics('mfe');

  if (metrics.length === 0) {
    return {
      totalMFEs: 0,
      averageLoadTime: 0,
      fastestMFE: null,
      slowestMFE: null,
    };
  }

  const totalLoadTime = metrics.reduce((sum, m) => sum + m.value, 0);
  const averageLoadTime = totalLoadTime / metrics.length;

  // Find fastest and slowest
  let fastestMFE: { name: string; loadTime: number } | null = null;
  let slowestMFE: { name: string; loadTime: number } | null = null;

  for (const metric of metrics) {
    const mfeName = metric.tags?.mfe || 'unknown';

    if (!fastestMFE || metric.value < fastestMFE.loadTime) {
      fastestMFE = { name: mfeName, loadTime: metric.value };
    }

    if (!slowestMFE || metric.value > slowestMFE.loadTime) {
      slowestMFE = { name: mfeName, loadTime: metric.value };
    }
  }

  return {
    totalMFEs: metrics.length,
    averageLoadTime,
    fastestMFE,
    slowestMFE,
  };
}

export default trackMFELoadStart;
