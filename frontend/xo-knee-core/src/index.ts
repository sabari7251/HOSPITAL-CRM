/**
 * @xo-knee/core — Universal Headless MFE & Application Kernel
 * 
 * Subsystem Modules:
 * - auth: Authentication, Session & Security Authorization
 * - network: HttpClient & Request Interceptor Pipeline
 * - events: Universal EventBus & Cross-MFE PubSub
 * - mfe: MFE Remote Registry & Resilience Circuit Breaker
 * - observability: Performance Tracking, Web Vitals & Audit Logs
 * - react: React Platform Hooks & Adapters
 * 
 * Legacy Re-exports:
 * - Re-exports all legacy boot infrastructure from src/core/index.ts for 100% backward compatibility.
 */

// Subsystem Modules
export * as authSubsystem from './auth/index.ts';
export * as networkSubsystem from './network/index.ts';
export * as eventsSubsystem from './events/index.ts';
export * as mfeSubsystem from './mfe/index.ts';
export * as observabilitySubsystem from './observability/index.ts';
export * as reactSubsystem from './react/index.ts';

// Modern Singletons & Utilities
export { auth, authorization, tokenManager, sessionManager } from './auth/index.ts';
export { api, HttpClient, PlatformError } from './network/index.ts';
export { eventBus, EventBus } from './events/index.ts';
export { mfeRegistry, circuitBreaker } from './mfe/index.ts';
export { audit, AuditLogger } from './observability/index.ts';
export { useAuth as useModernAuth, useOrganization as useModernOrganization, useEvent } from './react/index.ts';

// Legacy Backward-Compatible Exports
export * from './core/index.ts';
