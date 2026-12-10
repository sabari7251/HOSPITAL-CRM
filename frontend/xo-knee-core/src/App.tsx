import { LoadingState } from '@xo-knee/shared';
import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '@xo-knee/host-config';
import { RoleProvider } from './contexts/RoleContext';
import AppLayout from './layouts/AppLayout';
import {
  TenantAdminDashboard,
  TenantAdminHome,
  AddClient,
  ViewClient,
  EditClient,
  ClientsSettings,
  AdminListPage,
  AdminFormPage,
  AdminDetailsPage,
  ModuleUsersPage,
  ModuleUserFormPage,
  RequestsInboxPage,
  RequestDetailPage,
  RequestAccessPage,
  MyRequestsPage,
  Profile,
  ProfileSettings,
  HealthcareDashboard,
} from '@xo-knee/enterprise-admin';
import LoginPage from './pages/LoginPage';
import SetPasswordPage from './pages/SetPasswordPage';
import ModuleWelcome from './pages/ModuleWelcome';
import { DesignSystemShowcase } from '@xo-knee/shared';

/**
 * Dynamic Remote Module Loader
 * 
 * Loads federated module remotes at runtime via webpack's module federation.
 * Each remote is loaded asynchronously when the route is accessed.
 */

// Module URLs configuration - points to where each remote is deployed
// Maps remote names (used in createRemoteComponent) to their remoteEntry.js URLs
// MUST match the webpack.dev.cjs configuration ports
const REMOTE_URLS: Record<string, string> = {
  'OPD': 'http://localhost:3019/remoteEntry.js',
  'PHYSIO': 'http://localhost:3002/remoteEntry.js',
  'ANALYTICS': 'http://localhost:3003/remoteEntry.js',
  'MAINT': 'http://localhost:3004/remoteEntry.js',
  'CRM': 'http://localhost:3005/remoteEntry.js',
  'IP': 'http://localhost:3006/remoteEntry.js',
  'PES': 'http://localhost:3007/remoteEntry.js',
  'PULMONARY': 'http://localhost:3008/remoteEntry.js',
  'PACS': 'http://localhost:3009/remoteEntry.js',
  'LIMS': 'http://localhost:3010/remoteEntry.js',
  'CSSD': 'http://localhost:3011/remoteEntry.js',
  'REHAB': 'http://localhost:3012/remoteEntry.js',
  'ASSETS': 'http://localhost:3013/remoteEntry.js',
  'SUPPLY': 'http://localhost:3014/remoteEntry.js',
  'PROM': 'http://localhost:3015/remoteEntry.js',
  'HR': 'http://localhost:3016/remoteEntry.js',
  'BILLING': 'http://localhost:3017/remoteEntry.js',
  'HIS': 'http://localhost:3018/remoteEntry.js',
};

/**
 * Ensure webpack shared scope is initialized
 * This must be called BEFORE any remote tries to use React, ReactDOM, etc.
 */
function initializeSharedScope(): any {
  // The host's webpack puts shared modules in __webpack_require__.S
  // We need to expose this so remotes can access it
  if ((window as any).__webpack_require__?.S) {
    const sharedScope = (window as any).__webpack_require__.S;
    // Make it globally accessible
    (window as any).__WEBPACK_SHARE_START__ = sharedScope;
    console.log('[Federation] Shared scope initialized:', Object.keys(sharedScope).length, 'modules');
    return sharedScope;
  }
  
  // Fallback: check if already exposed
  if ((window as any).__WEBPACK_SHARE_START__) {
    console.log('[Federation] Using previously exposed shared scope');
    return (window as any).__WEBPACK_SHARE_START__;
  }
  
  console.warn('[Federation] Shared scope not available yet - this may cause issues');
  return null;
}

/**
 * Wait for shared scope to be ready with React available
 * This prevents race conditions where remotes try to access React before it's initialized
 */
async function waitForSharedScope(maxRetries = 20): Promise<boolean> {
  let retries = 0;
  while (retries < maxRetries) {
    const sharedScope = (window as any).__WEBPACK_SHARE_START__?.react?.[0]?.loaded;
    if (sharedScope) {
      console.log('[Federation] Shared scope React is ready');
      return true;
    }
    
    // Wait before retrying
    await new Promise(resolve => setTimeout(resolve, 50));
    retries++;
  }
  
  console.warn('[Federation] Shared scope React not ready after retries - proceeding anyway');
  return false;
}

/**
 * Expose the host's React to the global window for remotes to access
 * This is a last-resort workaround if remotes bundle their own React
 */
function exposeHostReact(): void {
  try {
    // Get React from the host's webpack shared scope
    const hostSharedScope = (window as any).__WEBPACK_SHARE_START__;
    if (hostSharedScope?.react?.[0]) {
      const reactModule = hostSharedScope.react[0];
      if (reactModule.get) {
        const getReact = reactModule.get();
        if (getReact && typeof getReact.then === 'function') {
          getReact.then((mod: any) => {
            (window as any).__HOST_REACT__ = mod.default || mod;
            console.log('[Federation] Host React exposed to window.__HOST_REACT__');
          }).catch((err: any) => {
            console.warn('[Federation] Failed to expose host React:', err);
          });
        }
      }
    }
  } catch (error) {
    console.warn('[Federation] Error exposing host React:', error);
  }
}

/**
 * Dynamically load a remote module's remoteEntry.js script
 * This registers the remote in window object for module federation
 */
async function loadRemoteEntry(remoteName: string): Promise<void> {
  const url = REMOTE_URLS[remoteName];
  if (!url) {
    throw new Error(`No URL configured for remote: ${remoteName}`);
  }

  // Check if already loaded
  if ((window as any)[remoteName]) {
    return;
  }

  // CRITICAL: Ensure shared scope is ready before loading remote
  initializeSharedScope();
  
  // Wait for React to be available in shared scope
  await waitForSharedScope();

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.type = 'text/javascript';
    script.async = true;

    script.onload = () => {
      // Wait a tick for the remote to be registered in window
      setTimeout(() => {
        if ((window as any)[remoteName]) {
          console.log(`[${remoteName}] Remote loaded and registered`);
          resolve();
        } else {
          reject(new Error(`Remote ${remoteName} failed to register after loading`));
        }
      }, 100);
    };

    script.onerror = () => {
      reject(new Error(`Failed to load remote entry for ${remoteName} from ${url}`));
    };

    document.head.appendChild(script);
  });
}

const createRemoteComponent = (remoteName: string) => {
  // Return a React.lazy-wrapped component that handles the async factory
  return React.lazy(async () => {
    try {
      // First, ensure the remote entry is loaded
      await loadRemoteEntry(remoteName);

      // Access the federated container from the window
      const container = (window as any)[remoteName];
      if (!container) {
        return {
          default: () => (
            <div style={{ padding: '20px', color: 'red' }}>
              Module '{remoteName}' failed to register
            </div>
          ),
        };
      }

      console.log(`[${remoteName}] Container found, initializing shared scope...`);

      // CRITICAL FIX: Initialize container.init() BEFORE getting './App'
      if (container.init && typeof container.init === 'function') {
        try {
          // Step 1: Tell webpack to initialize its sharing scope
          // This MUST be called before reading __webpack_require__.S
          // It ensures all shared modules are registered in the scope
          await __webpack_init_sharing__('default');
          
          // Step 2: Pass S['default'] - NOT S itself
          // S = { default: { react: {...}, 'react-dom': {...} } }  ← the registry
          // S['default'] = { react: {...}, 'react-dom': {...} }    ← what container.init needs
          const hostSharedScope = __webpack_share_scopes__.default;
          
          console.log(`[${remoteName}] Initializing with shared scope (${Object.keys(hostSharedScope).length} modules)`);
          await container.init(hostSharedScope);
          console.log(`[${remoteName}] ✓ Shared scope initialized`);
        } catch (initError) {
          console.warn(`[${remoteName}] Container.init() failed:`, initError);
        }
      }

      // NOW get the App factory after the shared scope is ready
      let factory;
      try {
        console.log(`[${remoteName}] Getting './App' factory from container`);
        factory = await container.get('./App');
        console.log(`[${remoteName}] ✓ Got App factory`);
      } catch (error) {
        console.error(`[${remoteName}] ✗ Failed to get ./App factory:`, error);
        throw new Error(`${remoteName} module export failed: ${error}`);
      }

      if (!factory) {
        throw new Error(`${remoteName} does not export ./App`);
      }

      const Module = factory();
      console.log(`[${remoteName}] ✓ Module created and ready to render`);
      return Module;
    } catch (error) {
      console.error(`[${remoteName}] ✗ Failed to load remote App:`, error);
      return {
        default: () => (
          <div style={{ padding: '20px', color: 'red' }}>
            <strong>Failed to load {remoteName} module</strong>
            <div style={{ marginTop: '10px', fontSize: '12px' }}>
              {error instanceof Error ? error.message : String(error)}
            </div>
          </div>
        ),
      };
    }
  });
};

const BillingRemoteApp = createRemoteComponent('BILLING');
const HrRemoteApp = createRemoteComponent('HR');
const CrmRemoteApp = createRemoteComponent('CRM');
const AssetsRemoteApp = createRemoteComponent('ASSETS');
const PromRemoteApp = createRemoteComponent('PROM');
const HisRemoteApp = createRemoteComponent('HIS');
const OpdRemoteApp = createRemoteComponent('OPD');
const AnalyticsRemoteApp = createRemoteComponent('ANALYTICS');
const SupplyRemoteApp = createRemoteComponent('SUPPLY');
const MaintRemoteApp = createRemoteComponent('MAINT');
const PesRemoteApp = createRemoteComponent('PES');
const PhysioRemoteApp = createRemoteComponent('PHYSIO');
const IpRemoteApp = createRemoteComponent('IP');
const CssdRemoteApp = createRemoteComponent('CSSD');
const PulmonaryRemoteApp = createRemoteComponent('PULMONARY');
const LimsRemoteApp = createRemoteComponent('LIMS');
const PacsRemoteApp = createRemoteComponent('PACS');
const RehabRemoteApp = createRemoteComponent('REHAB');
import { ProtectedRoute } from './react/ProtectedRoute';
import { initializeDefaultFlags } from './services/FeatureFlags';
import { versionManager } from './services/VersionManager';
import { Box, CircularProgress } from '@mui/material';
import { buildDefaultRoute, clientsRoute } from './utils/routes';
import { SESSION_EXPIRED_EVENT, setApiFetchAuthenticated } from './utils/apiClient';

/**
 * App Routes
 *
 * Single routing source of truth. Authenticated users get a persistent
 * HealthcareLayout parent route (fixed header + sidebar) with nested child
 * routes that render into its <Outlet/>; MFE modules load via MFEModuleLoader.
 * The sidebar navigation is generated from the route registry (src/config/routes).
 */

/**
 * Redirects /{orgCode} -> /{orgCode}/clients using the actual orgCode param,
 * so the resulting URL is always absolute and concrete (never relative).
 */
const OrgClientsRedirect: React.FC = () => {
  const { orgCode } = useParams();
  return <Navigate to={clientsRoute(orgCode || '')} replace />;
};

const AppRoutes: React.FC = () => {
  // The host auth context already provides the logged-in user with
  // organization_code (see AuthContext login normalization), so we can drive
  // both the auth gate and org-aware routing from a single source of truth.
  // isLoading is true while the provider rehydrates the session from
  // localStorage on a fresh page load / reload.
  const { user: authUser, isLoading: authLoading, logout } = useAuth();

  // Initialize feature flags and shared scope on first load
  React.useEffect(() => {
    // CRITICAL: Expose host's webpack shared scope immediately
    // This MUST happen before any remote tries to load/init
    const exposedScope = initializeSharedScope();
    
    // Also expose React to window as a fallback for remotes
    exposeHostReact();
    
    if (!exposedScope) {
      console.warn('[App] Shared scope failed to initialize - modules may not load properly');
    }
    
    initializeDefaultFlags();
    // Register module versions for tracking (stable channel).
    versionManager.register('his', '1.0.0', 'http://localhost:3018/remoteEntry.js', 'stable');
    versionManager.register('opd', '1.0.0', 'http://localhost:3001/remoteEntry.js', 'stable');
  }, []);

  // When any apiFetch call gets a 401 (session expired / cookie gone), the
  // backend is telling us the session is no longer valid. Navigate to /login
  // so the user re-authenticates cleanly instead of seeing a cryptic error.
  //
  // Keep the apiFetch module-level authenticated flag in sync with auth state.
  // This ensures 401s on protected endpoints are only treated as "session expired"
  // when a user is actually logged in — not during page load, activation flow,
  // or any race condition before login completes.
  React.useEffect(() => {
    setApiFetchAuthenticated(!!authUser);
  }, [authUser]);

  // logoutRef keeps the latest logout function reachable from a stable event
  // handler so we don't need to re-register the listener every time `logout`
  // changes identity (which would create a gap between remove and re-add where
  // an event could be missed or fire twice).
  //
  // handlingRef persists across re-renders/StrictMode double-invocations so the
  // dedup flag isn't reset by a closure being torn down and recreated.
  const logoutRef = React.useRef(logout);
  React.useEffect(() => { logoutRef.current = logout; }, [logout]);

  const handlingRef = React.useRef(false);
  React.useEffect(() => {
    const handleSessionExpired = () => {
      if (handlingRef.current) return;
      handlingRef.current = true;
      logoutRef.current().catch(() => {}).finally(() => {
        handlingRef.current = false;
      });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // stable: registered once, uses refs for fresh values

  // Single source of truth for the post-login landing route. If the org code
  // isn't resolvable yet, buildDefaultRoute returns '/login'; we keep the user
  // on '/' in that case so we don't drop a valid session.
  const getDefaultRoute = () => {
    const dest = buildDefaultRoute(authUser as any);
    return dest === '/login' && authUser ? '/' : dest;
  };

  // While the auth provider rehydrates the session from localStorage (on a
  // page reload), don't decide the route tree yet. Rendering the public tree
  // prematurely would replace the URL with /login and blank the page.
  if (authLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          width: '100vw',
        }}
      >
        <LoadingState variant="spinner" />
      </Box>
    );
  }

  return (
    <Routes>
      {authUser ? (
        <>
              {/* Root path redirects based on role */}
              <Route 
                path="/" 
                element={<Navigate to={getDefaultRoute()} replace />}
              />
              
              {/*
                Modules HOME — SUPER_ADMIN / MODULE_ADMIN / MODULE_USER.
                Route: /{orgCode}/modules (e.g., /MHG/modules)
                HealthcareDashboard renders the role-appropriate home:
                super admin -> all modules; module admin/user -> their modules.
              */}
              <Route
                path="/:orgCode/modules"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'MODULE_ADMIN', 'MODULE_USER']} fallbackRoute="/:orgCode/clients">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<HealthcareDashboard />} />
                <Route path="*" element={<HealthcareDashboard />} />
              </Route>

              {/*
                Admin Management — SUPER_ADMIN / MODULE_ADMIN.
                Route: /{orgCode}/admin-manage (list) + add/view/edit sub-pages.
              */}
              <Route
                path="/:orgCode/admin-manage"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN']} fallbackRoute="/:orgCode/modules">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminListPage />} />
                <Route path="add" element={<AdminFormPage />} />
                <Route path=":id/edit" element={<AdminFormPage />} />
                <Route path=":id" element={<AdminDetailsPage />} />
              </Route>

              {/*
                Module Users management — MODULE_ADMIN only.
                Route: /{orgCode}/user-manage (list) + add / :id/edit.
                Super admins do NOT create module users directly; they manage
                module admins and approve access requests. Module admins can
                only manage users in modules they administer (enforced on the
                backend too).
              */}
              <Route
                path="/:orgCode/user-manage"
                element={
                  <ProtectedRoute allowedRoles={['MODULE_ADMIN']} fallbackRoute="/:orgCode/modules">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<ModuleUsersPage />} />
                <Route path="add" element={<ModuleUserFormPage />} />
                <Route path=":id/edit" element={<ModuleUserFormPage />} />
              </Route>

              {/*
                Module access requests inbox — SUPER_ADMIN and MODULE_ADMIN.
                Approvers review requests routed to them (approve/reject).
                Route: /{orgCode}/requests
              */}
              <Route
                path="/:orgCode/requests"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'MODULE_ADMIN']} fallbackRoute="/:orgCode/clients">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RequestsInboxPage />} />
                <Route path=":id" element={<RequestDetailPage />} />
              </Route>

              {/*
                Request Access page — any authenticated user can submit a module
                access request. Full page (no dialog).
                Route: /{orgCode}/request-access?module=<id>
              */}
              <Route
                path="/:orgCode/request-access"
                element={
                  <ProtectedRoute
                    allowedRoles={['SUPER_ADMIN', 'MODULE_ADMIN', 'TENANT_ADMIN', 'MODULE_USER']}
                  >
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RequestAccessPage />} />
              </Route>

              {/*
                My Requests — a requester's own module access requests + status.
                Route: /{orgCode}/my-requests
              */}
              <Route
                path="/:orgCode/my-requests"
                element={
                  <ProtectedRoute
                    allowedRoles={['SUPER_ADMIN', 'MODULE_ADMIN', 'MODULE_USER']}
                  >
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<MyRequestsPage />} />
              </Route>

              {/*
                Account pages — Profile & Account Settings.

                GENERIC, role-agnostic pages available to EVERY authenticated
                user (super admin, module admin, tenant admin, module user).
                Only the data differs per user. Kept OUTSIDE the tenant-only
                guard so admins can open them too.

                Routes: /{orgCode}/profile, /{orgCode}/account-settings
                Uses distinct parent paths so there is no "/:orgCode" collision
                with the tenant section below.
              */}
              <Route
                path="/:orgCode/profile"
                element={
                  <ProtectedRoute
                    allowedRoles={['SUPER_ADMIN', 'MODULE_ADMIN', 'TENANT_ADMIN', 'MODULE_USER']}
                  >
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Profile />} />
              </Route>
              <Route
                path="/:orgCode/account-settings"
                element={
                  <ProtectedRoute
                    allowedRoles={['SUPER_ADMIN', 'MODULE_ADMIN', 'TENANT_ADMIN', 'MODULE_USER']}
                  >
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<ProfileSettings />} />
              </Route>

              {/*
                Tenant-admin section.
                
                Route: /{orgCode}/* (e.g., /MHG/*, /AHS/*)

                HealthcareLayout is mounted ONCE here as a parent layout route.
                It renders the fixed Header + Sidebar and an <Outlet/>; the child
                routes below render into that outlet. Because the layout element
                is shared across all children, the header and sidebar stay
                mounted and only the page content swaps on navigation.

                The ProtectedRoute + RoleProvider wrap the layout (once) so the
                guard/role context also persists across child navigation.
              */}
              <Route
                path="/:orgCode"
                element={
                  <ProtectedRoute allowedRoles={['TENANT_ADMIN']} fallbackRoute="/:orgCode/admin">
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                {/* /{orgCode} -> Tenant Admin Home */}
                <Route index element={<TenantAdminHome />} />
                <Route path="home" element={<TenantAdminHome />} />

                {/* /{orgCode}/clients */}
                <Route path="clients" element={<TenantAdminDashboard />} />
                {/* /{orgCode}/clients/add */}
                <Route path="clients/add" element={<AddClient />} />
                {/* /{orgCode}/clients/:clientId */}
                <Route path="clients/:clientId" element={<ViewClient />} />
                {/* /{orgCode}/clients/:clientId/edit */}
                <Route path="clients/:clientId/edit" element={<EditClient />} />

                {/* /{orgCode}/settings (tenant organization settings) */}
                <Route path="settings" element={<ClientsSettings />} />

                {/* profile & account-settings are handled by the dedicated,
                    role-agnostic routes above (available to all roles). */}
              </Route>
              

              {/* Design System Showcase - Component Library */}
              <Route path="/design-system" element={<DesignSystemShowcase />} />


              {/* Other pages with AppLayout (header only) */}
              <Route element={<AppLayout showSidebar={false} />}>
                {/* Add other routes here as needed */}
              </Route>

              {/* Module routes (18), org-scoped: /{orgCode}/xo-knee-<id>[/...].
                  Each renders an access-gated welcome placeholder inside the
                  persistent HealthcareLayout. ModuleWelcome resolves the module
                  from the URL and shows a "no access" tip if the user isn't
                  granted it. Kept in sync with MODULES_CONFIG. */}
              <Route path="/:orgCode" element={<AppLayout />}>
                {/* OPD — federated MFE (xo-knee-opd). */}
                <Route
                  path="xo-knee-opd/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading OPD…</div>}>
                      <OpdRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-pes/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <PesRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-physio/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <PhysioRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-ip/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <IpRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-cssd/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <CssdRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* HIS — federated MFE (xo-knee-his). */}
                <Route
                  path="xo-knee-his/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading HIS…</div>}>
                      <HisRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-pulmonary-testing/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <PulmonaryRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-lims/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <LimsRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-pacs/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <PacsRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-rehab-centre/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <RehabRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* CRM — federated MFE (xo-knee-crm). Mounted on a
                    wildcard so the remote's own child routes resolve here. */}
                <Route
                  path="xo-knee-crm/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading CRM…</div>}>
                      <CrmRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* Human Resources — federated MFE (xo-knee-hr). */}
                <Route
                  path="xo-knee-hr/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading HR…</div>}>
                      <HrRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* Billing & Finance — federated MFE (xo-knee-billing-finance).
                    The remote App renders its own child routes; mount it on a
                    wildcard so those relative routes resolve under this base. */}
                <Route
                  path="xo-knee-billing-finance/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading Billing…</div>}>
                      <BillingRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-supply-chain/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <SupplyRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* Asset Management — federated MFE (xo-knee-asset-management). */}
                <Route
                  path="xo-knee-asset-management/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading Assets…</div>}>
                      <AssetsRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* PROM — federated MFE (xo-knee-prom). Mounted on a wildcard so
                    the remote's own child routes resolve under this base. */}
                <Route
                  path="xo-knee-prom/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading Patient Outcomes…</div>}>
                      <PromRemoteApp />
                    </React.Suspense>
                  }
                />
                <Route
                  path="xo-knee-maintenance/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
                      <MaintRemoteApp />
                    </React.Suspense>
                  }
                />
                {/* Reports & Analytics — federated MFE. */}
                <Route
                  path="xo-knee-reports-analytics/*"
                  element={
                    <React.Suspense fallback={<div style={{ padding: 24 }}>Loading Reports…</div>}>
                      <AnalyticsRemoteApp />
                    </React.Suspense>
                  }
                />
              </Route>
                {/* All other module routes disabled - MFE modules not running */}
                {/* 
                <Route path="xo-knee-pes/*" element={<React.Suspense fallback={<div>Loading…</div>}><PesRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-physio/*" element={<React.Suspense fallback={<div>Loading…</div>}><PhysioRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-ip/*" element={<React.Suspense fallback={<div>Loading…</div>}><IpRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-cssd/*" element={<React.Suspense fallback={<div>Loading…</div>}><CssdRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-his/*" element={<React.Suspense fallback={<div>Loading HIS…</div>}><HisRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-pulmonary-testing/*" element={<React.Suspense fallback={<div>Loading…</div>}><PulmonaryRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-lims/*" element={<React.Suspense fallback={<div>Loading…</div>}><LimsRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-pacs/*" element={<React.Suspense fallback={<div>Loading…</div>}><PacsRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-rehab-centre/*" element={<React.Suspense fallback={<div>Loading…</div>}><RehabRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-crm/*" element={<React.Suspense fallback={<div>Loading CRM…</div>}><CrmRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-hr/*" element={<React.Suspense fallback={<div>Loading HR…</div>}><HrRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-billing-finance/*" element={<React.Suspense fallback={<div>Loading Billing…</div>}><BillingRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-supply-chain/*" element={<React.Suspense fallback={<div>Loading…</div>}><SupplyRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-asset-management/*" element={<React.Suspense fallback={<div>Loading Assets…</div>}><AssetsRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-prom/*" element={<React.Suspense fallback={<div>Loading Patient Outcomes…</div>}><PromRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-maintenance/*" element={<React.Suspense fallback={<div>Loading…</div>}><MaintRemoteApp /></React.Suspense>} />
                <Route path="xo-knee-reports-analytics/*" element={<React.Suspense fallback={<div>Loading Reports…</div>}><AnalyticsRemoteApp /></React.Suspense>} />
                */}

              {/* Public account-activation page. Kept reachable even when a
                  session exists (e.g. an admin clicks a link) so the token
                  flow always works. */}
              <Route path="/activate" element={<SetPasswordPage />} />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        <>
          {/* Public routes without layout */}
          <Route path="/login" element={<LoginPage />} />
          {/* Public account-activation (set-password) page — outside the auth
              gate so newly-created (not-yet-logged-in) users can activate. */}
          <Route path="/activate" element={<SetPasswordPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}
    </Routes>
  );
};

/**
 * App Component
 * Contains ONLY routes and page components
 * ALL providers (auth, theme, root) are now handled by RootProvider from @xo-knee/host-config
 * 
 * Provider hierarchy (see src/main.tsx):
 * RootProvider (@xo-knee/host-config)
 *   ├─ CoreRootProvider (@xo-knee/core)
 *   ├─ ThemeProvider (custom MUI theme)
 *   └─ AuthProvider (host auth with mock dev support)
 *      └─ App (this component - ONLY routes)
 */
const App: React.FC = () => {
  // Wrap the entire app in RoleProvider so useRole() works everywhere.
  // RoleProvider fetches the real logged-in user (with organization.code)
  // from /auth/current-user after login, which drives org-aware routing.
  return (
    <RoleProvider>
      <AppRoutes />
    </RoleProvider>
  );
};

export default App;
