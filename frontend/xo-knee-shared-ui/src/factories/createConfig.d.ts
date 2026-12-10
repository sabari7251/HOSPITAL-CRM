import type { AppConfig } from './types';
/**
 * Reads runtime environment configuration. Each app (Host, each MFE)
 * calls this once at bootstrap. Values are read from window.__XO_ENV__
 * when present (injected by the Host at deploy time) with sane
 * dev-mode fallbacks, so an MFE run standalone still works.
 */
export declare function createConfig(overrides?: Partial<AppConfig>): AppConfig;
//# sourceMappingURL=createConfig.d.ts.map