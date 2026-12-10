/**
 * usePerformance Hook
 * React hooks for performance tracking and monitoring
 * 
 * @module hooks/usePerformance
 */

import { useEffect, useRef, useCallback } from 'react';
import { performanceMonitor, type PerformanceReport } from '../services/PerformanceMonitor';

/**
 * Hook to track component render time
 * 
 * Usage:
 * ```tsx
 * function MyComponent() {
 *   usePerformanceTracking('MyComponent');
 *   return <div>...</div>;
 * }
 * ```
 */
export function usePerformanceTracking(componentName: string): void {
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    startTimeRef.current = performance.now();

    return () => {
      const endTime = performance.now();
      const duration = endTime - startTimeRef.current;

      performanceMonitor.recordComponentRenderTime(componentName, duration);
    };
  }, [componentName]);
}

/**
 * Hook to track navigation (route change) timing
 * 
 * Usage:
 * ```tsx
 * function AppRoutes() {
 *   const location = useLocation();
 *   useNavigationTiming(location.pathname);
 *   return <Routes>...</Routes>;
 * }
 * ```
 */
export function useNavigationTiming(path: string): void {
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    startTimeRef.current = performance.now();

    return () => {
      const endTime = performance.now();
      const duration = endTime - startTimeRef.current;

      performanceMonitor.recordNavigationTiming(path, duration);
    };
  }, [path]);
}

/**
 * Hook to track API call timing
 * Returns a function to be called after API response
 * 
 * Usage:
 * ```tsx
 * function usePatientData() {
 *   const trackAPICall = useAPITiming('/api/patients');
 *   
 *   return useMutation({
 *     mutationFn: async (id: string) => {
 *       const start = performance.now();
 *       const response = await fetch(`/api/patients/${id}`);
 *       trackAPICall(performance.now() - start, response.status);
 *       return response.json();
 *     },
 *   });
 * }
 * ```
 */
export function useAPITiming(
  endpoint: string
): (duration: number, status: number) => void {
  return useCallback(
    (duration: number, status: number) => {
      performanceMonitor.recordAPIResponseTime(endpoint, duration, status);
    },
    [endpoint]
  );
}

/**
 * Hook to track MFE (Micro Frontend) load time
 * 
 * Usage:
 * ```tsx
 * function MFEWrapper({ mfeName }) {
 *   const trackMFELoad = useMFELoadTracking(mfeName);
 *   
 *   useEffect(() => {
 *     // MFE loading logic
 *     trackMFELoad(loadDuration);
 *   }, []);
 * }
 * ```
 */
export function useMFELoadTracking(
  mfeName: string
): (loadTime: number) => void {
  return useCallback(
    (loadTime: number) => {
      performanceMonitor.recordMFELoadTime(mfeName, loadTime);
    },
    [mfeName]
  );
}

/**
 * Hook to get current performance report
 * 
 * Usage:
 * ```tsx
 * function PerformanceDashboard() {
 *   const report = usePerformanceReport();
 *   return <div>{report.summary.api_avg}ms average API time</div>;
 * }
 * ```
 */
export function usePerformanceReport(): PerformanceReport {
  const [report, setReport] = React.useState<PerformanceReport>(() =>
    performanceMonitor.getReport()
  );

  // Update report when performance monitor updates
  useEffect(() => {
    const interval = setInterval(() => {
      setReport(performanceMonitor.getReport());
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return report;
}

/**
 * Hook to get Web Vitals
 * 
 * Usage:
 * ```tsx
 * function VitalsDisplay() {
 *   const vitals = useWebVitals();
 *   return vitals.map(v => <div key={v.name}>{v.name}: {v.value}</div>);
 * }
 * ```
 */
export function useWebVitals() {
  const [vitals, setVitals] = React.useState(() =>
    performanceMonitor.getWebVitals()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setVitals(performanceMonitor.getWebVitals());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return vitals;
}

/**
 * Hook to get custom metrics by category
 * 
 * Usage:
 * ```tsx
 * function APIMetrics() {
 *   const metrics = useMetrics('api');
 *   return metrics.map(m => <div key={m.name}>{m.name}: {m.value}ms</div>);
 * }
 * ```
 */
export function useMetrics(category?: string) {
  const [metrics, setMetrics] = React.useState(() =>
    performanceMonitor.getMetrics(category)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(performanceMonitor.getMetrics(category));
    }, 5000);

    return () => clearInterval(interval);
  }, [category]);

  return metrics;
}

/**
 * Hook to get performance alerts
 * 
 * Usage:
 * ```tsx
 * function AlertsPanel() {
 *   const alerts = usePerformanceAlerts();
 *   return alerts.map(a => <Alert key={a.timestamp} severity={a.severity} />);
 * }
 * ```
 */
export function usePerformanceAlerts() {
  const [alerts, setAlerts] = React.useState(() =>
    performanceMonitor.getAlerts()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setAlerts(performanceMonitor.getAlerts());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return alerts;
}

/**
 * Hook to track error rate
 * 
 * Usage:
 * ```tsx
 * function AppMonitor() {
 *   const trackError = useErrorRateTracking();
 *   
 *   useEffect(() => {
 *     trackError(errorCount, totalRequests);
 *   }, [errorCount, totalRequests]);
 * }
 * ```
 */
export function useErrorRateTracking(): (errorCount: number, totalCount: number) => void {
  return useCallback((errorCount: number, totalCount: number) => {
    performanceMonitor.recordErrorRate(errorCount, totalCount);
  }, []);
}

// Re-export React for convenience
import * as React from 'react';
