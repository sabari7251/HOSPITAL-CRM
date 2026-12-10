import type React from 'react';

/**
 * Environment variables configuration
 */
export interface IEnv {
  BASE_URL: string;
  APP_TITLE?: string;
  APP_BASE_PATH?: string;
  [key: string]: string | undefined;
}

/**
 * Runtime application configuration
 */
export interface IConfig {
  appTitle: string;
  baseUrl: string;
  basePath: string;
  gatewayUrl: string;
  endpoints: Record<string, string>;
  remotes: Record<string, string>;
  [key: string]: any;
}

/**
 * Fetcher scope definition for routing requests to services
 */
export interface IFetchScope {
  service: string;
  [key: string]: any;
}

/**
 * Options for fetcher HTTP requests
 */
export interface IFetcherOptions extends RequestInit {
  [key: string]: any;
}

/**
 * Fetcher interface for HTTP communication
 */
export interface IFetcher {
  endpoint: (url: string) => string;
  json: <T = any>(url: string, options?: IFetcherOptions) => Promise<T>;
  text: (url: string, options?: IFetcherOptions) => Promise<string>;
  binary: (url: string, options?: IFetcherOptions) => Promise<Uint8Array>;
}

/**
 * Fetcher factory function type
 */
export type IFetcherFactory = (scope: IFetchScope) => IFetcher;

/**
 * Remote micro-frontend entry configuration
 */
export interface IRemote {
  name: string;
  url: string;
  scope?: string;
  module?: string;
  [key: string]: any;
}

/**
 * Options for React Query queries
 */
export interface IQueryOptions {
  staleTime?: number;
  gcTime?: number;
  retry?: boolean | number | ((failureCount: number, error: unknown) => boolean);
  refetchOnWindowFocus?: boolean;
  refetchOnMount?: boolean;
  refetchOnReconnect?: boolean;
  [key: string]: any;
}

/**
 * Core route configuration
 */
export interface RouteConfig {
  path: string;
  name?: string;
  Component?: React.ComponentType<any>;
  element?: React.ReactNode;
  roles?: string[];
  permissions?: string[];
  departments?: string[];
  networks?: string[];
  belongs?: string;
  layout?: string;
  children?: RouteConfig[];
  exact?: boolean;
  meta?: Record<string, any>;
  [key: string]: any;
}

/**
 * RootProvider component props
 */
export interface RootProviderProps {
  env: IEnv;
  children?: React.ReactNode;
  routes?: RouteConfig[];
  auth?: React.ReactNode;
  onError?: (error: Error) => void;
}

/**
 * Bootstrap component props
 */
export interface BootstrapProps {
  env: IEnv;
  children: React.ReactNode;
}

/**
 * Sentinel component props
 */
export interface SentinelProps {
  children?: React.ReactNode;
  routes?: RouteConfig[];
  auth?: React.ReactNode;
  layout?: Record<string, (routes: RouteConfig[]) => React.ReactNode>;
}

/**
 * Routable component props
 */
export interface RoutableProps {
  routes: RouteConfig[];
  notFound?: React.ComponentType;
  loading?: React.ComponentType;
}
