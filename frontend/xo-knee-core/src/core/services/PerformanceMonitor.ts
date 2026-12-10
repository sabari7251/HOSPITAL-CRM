/**
 * PerformanceMonitor Service
 * Tracks Web Vitals, RUM metrics, and custom application metrics
 * 
 * @module services/PerformanceMonitor
 */

// ===== TYPES & INTERFACES =====

export interface WebVitalsMetric {
  name: 'LCP' | 'FID' | 'CLS' | 'FCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  navigationType: string;
}

export interface CustomMetric {
  name: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count' | 'percent';
  category: 'navigation' | 'api' | 'mfe' | 'render' | 'resource';
  tags?: Record<string, string>;
  timestamp: number;
}

export interface PerformanceAlert {
  metric: string;
  threshold: number;
  actual: number;
  severity: 'warning' | 'critical';
  timestamp: number;
}

export interface PerformanceReport {
  sessionId: string;
  vitals: WebVitalsMetric[];
  metrics: CustomMetric[];
  alerts: PerformanceAlert[];
  summary: Record<string, number>;
}

// ===== PERFORMANCE MONITOR CLASS =====

export class PerformanceMonitor {
  private metrics: Map<string, CustomMetric[]> = new Map();
  private vitals: WebVitalsMetric[] = [];
  private alerts: PerformanceAlert[] = [];
  private thresholds: Map<string, number> = new Map();
  private sessionId: string;
  private enabled: boolean = true;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeThresholds();
    this.setupPerformanceObservers();
  }

  /**
   * Initialize performance thresholds (ms or percentage)
   */
  private initializeThresholds(): void {
    // Web Vitals thresholds
    this.thresholds.set('LCP', 2500);      // Largest Contentful Paint
    this.thresholds.set('FID', 100);       // First Input Delay
    this.thresholds.set('CLS', 0.1);       // Cumulative Layout Shift
    this.thresholds.set('FCP', 1800);      // First Contentful Paint
    this.thresholds.set('TTFB', 600);      // Time to First Byte

    // Custom metric thresholds
    this.thresholds.set('apiResponseTime', 1000);
    this.thresholds.set('mfeLoadTime', 3000);
    this.thresholds.set('navigationTime', 2000);
    this.thresholds.set('errorRate', 5);   // percentage
  }

  /**
   * Setup Performance Observer for Web Vitals
   */
  private setupPerformanceObservers(): void {
    if (!this.enabled || typeof window === 'undefined') {
      return;
    }

    try {
      // Observe Long Tasks
      if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.recordMetric({
              name: 'long_task',
              value: entry.duration,
              unit: 'ms',
              category: 'render',
              tags: { type: 'long_task' },
              timestamp: Date.now(),
            });
          }
        });

        try {
          observer.observe({ entryTypes: ['longtask'] });
        } catch (e) {
          // longtask not supported
        }
      }
    } catch (error) {
      console.warn('Performance observers not fully supported:', error);
    }
  }

  /**
   * Record a Web Vital metric
   */
  recordWebVital(vital: WebVitalsMetric): void {
    if (!this.enabled) return;

    this.vitals.push(vital);

    // Check threshold
    const threshold = this.thresholds.get(vital.name);
    if (threshold && vital.value > threshold) {
      this.createAlert(vital.name, threshold, vital.value);
    }

    // Send to backend
    this.sendToBackend(vital);
  }

  /**
   * Record a custom metric
   */
  recordMetric(metric: CustomMetric): void {
    if (!this.enabled) return;

    if (!this.metrics.has(metric.category)) {
      this.metrics.set(metric.category, []);
    }

    this.metrics.get(metric.category)!.push(metric);

    // Check threshold
    const threshold = this.thresholds.get(metric.name);
    if (threshold && metric.value > threshold) {
      this.createAlert(metric.name, threshold, metric.value);
    }

    // Send to backend
    this.sendToBackend(metric);
  }

  /**
   * Record MFE load time
   */
  recordMFELoadTime(mfeName: string, loadTime: number): void {
    this.recordMetric({
      name: `mfe_load_${mfeName}`,
      value: loadTime,
      unit: 'ms',
      category: 'mfe',
      tags: { mfe: mfeName },
      timestamp: Date.now(),
    });
  }

  /**
   * Record API response time
   */
  recordAPIResponseTime(endpoint: string, duration: number, status: number): void {
    this.recordMetric({
      name: 'api_response_time',
      value: duration,
      unit: 'ms',
      category: 'api',
      tags: { endpoint, status: status.toString() },
      timestamp: Date.now(),
    });
  }

  /**
   * Record navigation (route) timing
   */
  recordNavigationTiming(path: string, duration: number): void {
    this.recordMetric({
      name: 'navigation_time',
      value: duration,
      unit: 'ms',
      category: 'navigation',
      tags: { path },
      timestamp: Date.now(),
    });
  }

  /**
   * Record error rate
   */
  recordErrorRate(errorCount: number, totalCount: number): void {
    const errorRate = totalCount > 0 ? (errorCount / totalCount) * 100 : 0;
    this.recordMetric({
      name: 'error_rate',
      value: errorRate,
      unit: 'percent',
      category: 'render',
      timestamp: Date.now(),
    });
  }

  /**
   * Record component render time
   */
  recordComponentRenderTime(componentName: string, duration: number): void {
    this.recordMetric({
      name: `component_render_${componentName}`,
      value: duration,
      unit: 'ms',
      category: 'render',
      tags: { component: componentName },
      timestamp: Date.now(),
    });
  }

  /**
   * Create performance alert when threshold exceeded
   */
  private createAlert(
    metric: string,
    threshold: number,
    actual: number
  ): void {
    const severity = actual > threshold * 1.5 ? 'critical' : 'warning';

    const alert: PerformanceAlert = {
      metric,
      threshold,
      actual,
      severity,
      timestamp: Date.now(),
    };

    this.alerts.push(alert);

    // Log alert
    const message = `Performance Alert [${severity}]: ${metric} = ${actual.toFixed(2)} (threshold: ${threshold})`;
    if (severity === 'critical') {
      console.error(message);
    } else {
      console.warn(message);
    }
  }

  /**
   * Get all Web Vitals
   */
  getWebVitals(): WebVitalsMetric[] {
    return [...this.vitals];
  }

  /**
   * Get metrics by category
   */
  getMetrics(category?: string): CustomMetric[] {
    if (category) {
      return this.metrics.get(category) || [];
    }
    return Array.from(this.metrics.values()).flat();
  }

  /**
   * Get all alerts
   */
  getAlerts(): PerformanceAlert[] {
    return [...this.alerts];
  }

  /**
   * Get performance report
   */
  getReport(): PerformanceReport {
    const summary: Record<string, number> = {};

    // Calculate category averages
    this.metrics.forEach((metricList, category) => {
      if (metricList.length > 0) {
        const avg = metricList.reduce((sum, m) => sum + m.value, 0) / metricList.length;
        summary[`${category}_avg`] = Math.round(avg);
        summary[`${category}_count`] = metricList.length;
      }
    });

    // Add vital ratings
    const goodVitals = this.vitals.filter((v) => v.rating === 'good').length;
    const needsImprovementVitals = this.vitals.filter(
      (v) => v.rating === 'needs-improvement'
    ).length;
    const poorVitals = this.vitals.filter((v) => v.rating === 'poor').length;

    summary.vitals_good = goodVitals;
    summary.vitals_needs_improvement = needsImprovementVitals;
    summary.vitals_poor = poorVitals;

    return {
      sessionId: this.sessionId,
      vitals: this.getWebVitals(),
      metrics: this.getMetrics(),
      alerts: this.getAlerts(),
      summary,
    };
  }

  /**
   * Send metrics to monitoring backend
   */
  private sendToBackend(metric: WebVitalsMetric | CustomMetric): void {
    if (!this.enabled || process.env.NODE_ENV === 'development' || typeof navigator === 'undefined') {
      return;
    }

    try {
      const data = {
        sessionId: this.sessionId,
        metric,
        timestamp: Date.now(),
        url: typeof window !== 'undefined' ? window.location.href : '',
      };

      // Use sendBeacon for reliability
      if ('sendBeacon' in navigator) {
        navigator.sendBeacon(
          '/api/metrics',
          JSON.stringify(data)
        );
      }
    } catch (error) {
      console.warn('Failed to send metrics:', error);
    }
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.metrics.clear();
    this.vitals = [];
    this.alerts = [];
  }

  /**
   * Enable/disable monitoring
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Get current session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }

  /**
   * Update threshold for a metric
   */
  setThreshold(metricName: string, value: number): void {
    this.thresholds.set(metricName, value);
  }
}

// ===== SINGLETON INSTANCE =====

export const performanceMonitor = new PerformanceMonitor();

// ===== DEFAULT EXPORT =====

export default performanceMonitor;
