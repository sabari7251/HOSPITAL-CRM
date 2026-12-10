import { LoadingState } from '@xo-knee/shared';
/**
 * RootProvider Component
 * 
 * The main integration point for all Phase 1 boot infrastructure.
 * 
 * This component orchestrates the complete initialization sequence:
 * 1. Bootstrap: Parse env, create config, fetch profile
 * 2. Singleton Contexts: Provide Config, Profile, Role, Network, Department, Fetcher
 * 3. Sentinel: Filter routes by role/permission/healthcare context
 * 4. Routable: Setup React Router with filtered routes
 * 5. MFE & Layout systems: Ready for dynamic loading and UI switching
 * 
 * Architecture:
 * RootProvider
 *   └─ Bootstrap (initialize, contexts)
 *      └─ BrowserRouter (React Router)
 *         └─ Sentinel (filter routes)
 *            └─ Routable (render routes)
 *               └─ Children (MFE content)
 * 
 * Usage in Host Application:
 * 
 *   import { RootProvider } from '@xo-knee/core';
 *   import App from './App';
 * 
 *   export default function Root() {
 *     const env: IEnv = {
 *       APP_TITLE: 'XO-Knee ERP',
 *       BASE_URL: window.location.origin,
 *       APP_BASE_PATH: '/app',
 *       ENDPOINT_HIS: 'https://his-api.example.com',
 *       ENDPOINT_OPD: 'https://opd-api.example.com',
 *       // ... more endpoints
 *     };
 * 
 *     return (
 *       <RootProvider env={env}>
 *         <App />
 *       </RootProvider>
 *     );
 *   }
 */

import React, { Suspense, useMemo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Box, CircularProgress, Alert, Typography } from '@mui/material';

import { IEnv, RootProviderProps, RouteConfig } from './types';
import { Bootstrap } from './boots/Bootstrap';
import { Sentinel, RouteErrorBoundary } from './boots/Sentinel';
import { Routable, LoadingFallback, NotFound } from './boots/Routable';

/**
 * Default loading UI - shown while app initializes
 */
function DefaultLoadingUI(): React.ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        gap: 2,
      }}
    >
      <CircularProgress size={60} />
      <Typography variant="body1" color="textSecondary">
        Initializing application...
      </Typography>
    </Box>
  );
}

/**
 * Error UI - shown if initialization fails
 */
function ErrorUI({ error }: { error: Error }): React.ReactElement {
  return (
    <Box sx={{ p: 4 }}>
      <Alert severity="error">
        <Typography variant="h6" gutterBottom>
          Application Error
        </Typography>
        <Typography variant="body2" gutterBottom>
          {error?.message || 'An unexpected error occurred'}
        </Typography>
        <Typography variant="caption" display="block">
          Please refresh the page or contact support if the problem persists.
        </Typography>
      </Alert>
    </Box>
  );
}

/**
 * RootProvider Component
 * 
 * Main integration component for Phase 1 boot infrastructure.
 * 
 * Props:
 * - env: Environment configuration (loaded from env.js or process.env)
 * - children: App content to render inside the provider stack
 * - routes: (optional) Routes to render; if omitted, routes come from MFEs
 * - auth: (optional) Custom auth UI to show if user not authenticated
 * - onError: (optional) Error callback for initialization errors
 * 
 * Flow:
 * 1. Bootstrap initializes config and fetches user profile
 * 2. BrowserRouter enables React Router
 * 3. Sentinel filters routes by user roles/permissions
 * 4. Routable renders React Router routes
 * 5. Children render inside the route context
 * 
 * Error handling:
 * - Config errors caught in Bootstrap
 * - Profile fetch errors caught in Bootstrap
 * - Route rendering errors caught by error boundaries in Sentinel
 * - React Router errors caught by NotFound component in Routable
 */
export function RootProvider({
  env,
  children,
  routes: initialRoutes,
  auth,
  onError,
}: RootProviderProps & {
  routes?: RouteConfig[];
  auth?: React.ReactNode;
  onError?: (error: Error) => void;
}): React.ReactElement {
  // Default routes (can be overridden by caller)
  const defaultRoutes: RouteConfig[] = useMemo(
    () => initialRoutes || [],
    [initialRoutes]
  );

  return (
    <Suspense fallback={<DefaultLoadingUI />}>
      <Bootstrap env={env}>
        <BrowserRouter basename={env.APP_BASE_PATH || '/'}>
          <RouteErrorBoundary fallback={<NotFound />}>
            <Sentinel
              routes={defaultRoutes}
              auth={auth}
              layout={{
                admin: (routes) => (
                  <Routable routes={routes} />
                ),
                clinical: (routes) => (
                  <Routable routes={routes} />
                ),
                ops: (routes) => (
                  <Routable routes={routes} />
                ),
                root: (routes) => (
                  <Routable routes={routes} />
                ),
              }}
            >
              {children}
            </Sentinel>
          </RouteErrorBoundary>
        </BrowserRouter>
      </Bootstrap>
    </Suspense>
  );
}

/**
 * RootProvider with layout customization
 * 
 * Advanced version allowing custom layout renderers per layout type.
 * 
 * Example:
 *   <RootProviderWithLayout
 *     env={env}
 *     layoutRenderers={{
 *       admin: (routes) => <AdminLayout routes={routes} />,
 *       clinical: (routes) => <ClinicalLayout routes={routes} />,
 *     }}
 *   >
 *     <App />
 *   </RootProviderWithLayout>
 */
export function RootProviderWithLayout({
  env,
  children,
  routes: initialRoutes,
  auth,
  layoutRenderers,
  onError,
}: RootProviderProps & {
  routes?: RouteConfig[];
  auth?: React.ReactNode;
  layoutRenderers?: Record<string, (routes: RouteConfig[]) => React.ReactNode>;
  onError?: (error: Error) => void;
}): React.ReactElement {
  const defaultRoutes = useMemo(
    () => initialRoutes || [],
    [initialRoutes]
  );

  return (
    <Suspense fallback={<DefaultLoadingUI />}>
      <Bootstrap env={env}>
        <BrowserRouter basename={env.APP_BASE_PATH || '/'}>
          <RouteErrorBoundary fallback={<NotFound />}>
            <Sentinel
              routes={defaultRoutes}
              auth={auth}
              layout={layoutRenderers}
            >
              {children}
            </Sentinel>
          </RouteErrorBoundary>
        </BrowserRouter>
      </Bootstrap>
    </Suspense>
  );
}

/**
 * Export common types for external use
 */
export type { RootProviderProps };
