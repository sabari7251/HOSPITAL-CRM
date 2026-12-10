import { LoadingState } from '@xo-knee/shared';
/**
 * Bootstrap Component
 * 
 * The Bootstrap component is the initialization engine for the entire application.
 * It runs once on app startup and:
 * 1. Parses environment configuration
 * 2. Initializes dependency injection (TypeDI)
 * 3. Fetches user profile from authentication backend
 * 4. Sets up global contexts (config, profile, fetcher)
 * 5. Prepares React Query for data fetching
 * 
 * Flow:
 * App mounts
 *   └─> RootProvider
 *        └─> Bootstrap
 *             ├─> Parse environment
 *             ├─> Create config
 *             ├─> Initialize TypeDI
 *             ├─> Fetch profile (suspends until complete)
 *             ├─> Setup contexts
 *             └─> Render children
 */

import 'reflect-metadata';
import { useContainer } from 'class-validator';
import Container from 'typedi';
import { Box, CircularProgress, Typography, Alert } from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';

import { IConfig, IProfile, BootstrapProps } from '../types';
import { createConfig, createFetcher, createToURL, createToHeaders } from '../factories';
import {
  ConfigContext,
  ProfileContext,
  RoleContext,
  NetworkContext,
  DepartmentContext,
  FetcherContext,
} from '../contexts';

/**
 * Parse URL to extract network/department and other path parameters
 * 
 * Examples:
 * /admin/department/OPD/dashboard -> { department: 'OPD' }
 * /stack/hospital-1/opd -> { network: 'hospital-1' }
 */
function parseURL(href: string): {
  network?: string;
  department?: string;
} {
  try {
    const url = new URL(href);
    const pathname = url.pathname;

    // Parse paths like /admin/department/DEPT_ID/page
    const parts = pathname.split('/').filter((p) => p);

    return {
      network: parts[1] === 'department' ? parts[2] : undefined,
      department: parts[1] === 'department' ? parts[2] : undefined,
    };
  } catch {
    return {};
  }
}

/**
 * Fetch user profile from auth backend
 * 
 * Called after config is ready to get current user information:
 * - User ID, name, email
 * - Roles and permissions
 * - Department entitlements
 * - Module access
 * 
 * @param config - Configuration with API endpoints
 * @param authToken - Optional auth token (from cookie or localStorage)
 * @returns User profile
 * @throws Error on auth failure (401/403) or network error
 */
async function fetchUserProfile(config: IConfig, authToken: string | null): Promise<IProfile> {
  // Get auth endpoint (fallback to gateway if not specified)
  const authEndpoint = config.endpoints.auth || config.gatewayUrl;

  // Build URL to fetch profile
  const url = new URL('api/v1/auth/profile', authEndpoint).href;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
  });

  // Handle auth errors (401/403)
  if (response.status === 401 || response.status === 403) {
    // Clear stored auth
    localStorage.removeItem('auth_token');
    document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';

    // Redirect to login
    window.location.href = '/auth/login';
    throw new Error('Unauthorized');
  }

  // Handle other HTTP errors
  if (!response.ok) {
    throw new Error(
      `Failed to fetch profile: HTTP ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<IProfile>;
}

/**
 * Bootstrap Component
 * 
 * Initializes the application by:
 * 1. Setting up TypeDI dependency injection
 * 2. Creating configuration from environment
 * 3. Fetching user profile
 * 4. Providing contexts to children
 * 
 * Uses React Suspense, so rendering waits for profile to load.
 */
export function Bootstrap({ env, children }: BootstrapProps): React.ReactElement {
  // Setup TypeDI for class-validator decorators
  // This allows class-validator to use TypeDI for dependency resolution
  useContainer(Container, { fallbackOnErrors: true });

  // Parse URL to extract context (e.g., selected department)
  const urlParams = parseURL(window.location.href);

  // Create configuration from environment variables
  let config: IConfig;
  try {
    config = createConfig(env);
  } catch (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          <Typography variant="h6" gutterBottom>
            Configuration Error
          </Typography>
          <Typography variant="body2">
            {error instanceof Error ? error.message : String(error)}
          </Typography>
        </Alert>
      </Box>
    );
  }

  // Store config in TypeDI container for injectable services
  Container.set('config', config);

  // Fetch user profile
  // Uses React Query with suspense, so component suspends until profile loads
  const { data: profile, isError: profileError, error: profileErrorDetail } = useSuspenseQuery({
    queryKey: ['auth-profile'],
    queryFn: async () => {
      // Try to get auth token from storage
      const authToken =
        localStorage.getItem('auth_token') ||
        document.cookie.match(/auth_token=([^;]*)/)?.[1] ||
        null;

      return fetchUserProfile(config, authToken);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    retryDelay: 1000,
  });

  // If profile fetch failed, show error UI
  if (profileError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          <Typography variant="h6" gutterBottom>
            Failed to Load User Profile
          </Typography>
          <Typography variant="body2" gutterBottom>
            {profileErrorDetail instanceof Error ? profileErrorDetail.message : 'Unknown error'}
          </Typography>
          <Typography variant="caption">
            Please refresh the page or contact support if the problem persists.
          </Typography>
        </Alert>
      </Box>
    );
  }

  // Verify profile loaded
  if (!profile) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <LoadingState variant="spinner" />
      </Box>
    );
  }

  // Create fetcher for API calls
  const toURL = createToURL(config);
  const toHeaders = createToHeaders(config, localStorage.getItem('auth_token'));
  const fetcher = createFetcher(config, toURL, toHeaders);

  // Store fetcher in TypeDI container
  Container.set('fetcher-factory', fetcher);

  // Render with all singleton contexts initialized (TASK 2)
  return (
    <ConfigContext.Provider value={config}>
      <ProfileContext.Provider
        value={{
          profile: profile as IProfile,
          setProfile: () => {
            // Profile is fetched once and immutable during session
          },
        }}
      >
        <RoleContext.Provider
          value={{
            roles: profile.roles,
            permissions: profile.permissions,
            hasRole: (role: string) => profile.roles.includes(role),
            hasPermission: (permission: string) => profile.permissions.includes(permission),
          }}
        >
          <NetworkContext.Provider
            value={{
              network: urlParams.network || null,
              setNetwork: () => {
                // Network selection handled by parent component
              },
              availableNetworks: profile.entitlements?.departments || [],
            }}
          >
            <DepartmentContext.Provider
              value={{
                department: profile.department || null,
                setDepartment: () => {
                  // Department selection handled by parent component
                },
                availableDepartments: profile.entitlements?.departments || [],
              }}
            >
              <FetcherContext.Provider value={fetcher}>
                {children}
              </FetcherContext.Provider>
            </DepartmentContext.Provider>
          </NetworkContext.Provider>
        </RoleContext.Provider>
      </ProfileContext.Provider>
    </ConfigContext.Provider>
  );
}
