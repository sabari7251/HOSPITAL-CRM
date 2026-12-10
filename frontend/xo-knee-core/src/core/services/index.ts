/**
 * Services Module
 * Core services for the application (monitoring, tracking, etc.)
 */

export { PerformanceMonitor, performanceMonitor } from './PerformanceMonitor';
export type {
  WebVitalsMetric,
  CustomMetric,
  PerformanceAlert,
  PerformanceReport,
} from './PerformanceMonitor';
