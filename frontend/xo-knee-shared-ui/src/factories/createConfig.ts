import type { AppConfig } from './types';

/**
 * Reads runtime environment configuration. Each app (Host, each MFE)
 * calls this once at bootstrap. Values are read from window.__XO_ENV__
 * when present (injected by the Host at deploy time) with sane
 * dev-mode fallbacks, so an MFE run standalone still works.
 */
export function createConfig(overrides?: Partial<AppConfig>): AppConfig {
  const injected = (typeof window !== 'undefined' && (window as any).__XO_ENV__) || {};

  return {
    apiBaseUrl: '',
    useMocks: true,
    mockLatencyMs: 300,
    environment: 'development',
    ...injected,
    ...overrides,
  };
}
