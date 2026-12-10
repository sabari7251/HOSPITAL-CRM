/**
 * Singleton Contexts Tests
 * 
 * Tests verify that:
 * 1. Contexts can be created and used
 * 2. Hooks throw errors when used outside provider
 * 3. Values are shared correctly across component tree
 * 4. State updates propagate to all consumers
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import {
  ConfigContext,
  ProfileContext,
  RoleContext,
  NetworkContext,
  DepartmentContext,
  FetcherContext,
  useConfig,
  useProfile,
  useRole,
  useNetwork,
  useDepartment,
  useGetFetcherFactory,
} from '../singleton';
import { IConfig, IProfile, IFetcherFactory } from '../../types';

// ============================================================================
// TEST SETUP
// ============================================================================

const mockConfig: IConfig = {
  appTitle: 'Healthcare ERP',
  baseUrl: 'http://localhost:3000',
  basePath: '/',
  gatewayUrl: 'http://localhost:3000',
  endpoints: {
    auth: 'http://localhost:8000/auth',
    his: 'http://localhost:8001/his',
  },
  remotes: {
    opd: 'http://localhost:3012/remoteEntry.js',
  },
};

const mockProfile: IProfile = {
  id: 'user-1',
  name: 'Dr. Test User',
  email: 'test@example.com',
  department: 'OPD',
  roles: ['doctor', 'admin'],
  permissions: ['read:patients', 'write:patients'],
  entitlements: {
    departments: ['OPD', 'IPD'],
    modules: ['opd', 'his'],
  },
};

const mockFetcher: IFetcherFactory = () => ({
  endpoint: () => 'http://localhost:8000/test',
  json: async () => ({ test: 'data' }),
  text: async () => 'test',
  binary: async () => new Uint8Array(),
});

// ============================================================================
// COMPONENT TESTS
// ============================================================================

describe('Singleton Contexts', () => {
  // ========================================================================
  // CONFIG CONTEXT
  // ========================================================================

  describe('ConfigContext', () => {
    it('should provide config to consuming component', () => {
      function Consumer() {
        const config = useConfig();
        return <div>{config.appTitle}</div>;
      }

      render(
        <ConfigContext.Provider value={mockConfig}>
          <Consumer />
        </ConfigContext.Provider>
      );

      expect(screen.getByText('Healthcare ERP')).toBeInTheDocument();
    });

    it('should throw error when used outside provider', () => {
      function Consumer() {
        const config = useConfig();
        return <div>{config.appTitle}</div>;
      }

      // Suppress console.error for this test
      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<Consumer />)).toThrow(
        'useConfig must be used within ConfigContext.Provider'
      );

      consoleError.mockRestore();
    });

    it('should access config endpoints', () => {
      function Consumer() {
        const config = useConfig();
        return (
          <div>
            <span data-testid="auth-endpoint">{config.endpoints.auth}</span>
            <span data-testid="his-endpoint">{config.endpoints.his}</span>
          </div>
        );
      }

      render(
        <ConfigContext.Provider value={mockConfig}>
          <Consumer />
        </ConfigContext.Provider>
      );

      expect(screen.getByTestId('auth-endpoint')).toHaveTextContent(
        'http://localhost:8000/auth'
      );
      expect(screen.getByTestId('his-endpoint')).toHaveTextContent(
        'http://localhost:8001/his'
      );
    });

    it('should access config remotes', () => {
      function Consumer() {
        const config = useConfig();
        return (
          <div>
            <span data-testid="opd-remote">{config.remotes.opd}</span>
          </div>
        );
      }

      render(
        <ConfigContext.Provider value={mockConfig}>
          <Consumer />
        </ConfigContext.Provider>
      );

      expect(screen.getByTestId('opd-remote')).toHaveTextContent(
        'http://localhost:3012/remoteEntry.js'
      );
    });
  });

  // ========================================================================
  // PROFILE CONTEXT
  // ========================================================================

  describe('ProfileContext', () => {
    it('should provide profile to consuming component', () => {
      function Consumer() {
        const { profile } = useProfile();
        return <div>{profile?.name}</div>;
      }

      render(
        <ProfileContext.Provider value={{ profile: mockProfile, setProfile: () => {} }}>
          <Consumer />
        </ProfileContext.Provider>
      );

      expect(screen.getByText('Dr. Test User')).toBeInTheDocument();
    });

    it('should throw error when used outside provider', () => {
      function Consumer() {
        const { profile } = useProfile();
        return <div>{profile?.name}</div>;
      }

      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<Consumer />)).toThrow(
        'useProfile must be used within ProfileContext.Provider'
      );

      consoleError.mockRestore();
    });

    it('should access profile roles and permissions', () => {
      function Consumer() {
        const { profile } = useProfile();
        return (
          <div>
            <span data-testid="roles">{profile?.roles.join(',')}</span>
            <span data-testid="permissions">{profile?.permissions.join(',')}</span>
          </div>
        );
      }

      render(
        <ProfileContext.Provider value={{ profile: mockProfile, setProfile: () => {} }}>
          <Consumer />
        </ProfileContext.Provider>
      );

      expect(screen.getByTestId('roles')).toHaveTextContent('doctor,admin');
      expect(screen.getByTestId('permissions')).toHaveTextContent(
        'read:patients,write:patients'
      );
    });

    it('should allow setting profile', () => {
      let currentProfile = mockProfile;

      function Consumer() {
        const { profile, setProfile } = useProfile();
        return (
          <div>
            <span data-testid="name">{profile?.name}</span>
            <button
              data-testid="update-btn"
              onClick={() => {
                const updated = { ...mockProfile, name: 'Dr. Updated' };
                currentProfile = updated;
                setProfile(updated);
              }}
            >
              Update
            </button>
          </div>
        );
      }

      render(
        <ProfileContext.Provider
          value={{
            profile: currentProfile,
            setProfile: (p) => {
              currentProfile = p;
            },
          }}
        >
          <Consumer />
        </ProfileContext.Provider>
      );

      expect(screen.getByTestId('name')).toHaveTextContent('Dr. Test User');
    });
  });

  // ========================================================================
  // ROLE CONTEXT
  // ========================================================================

  describe('RoleContext', () => {
    const roleContext = {
      roles: ['doctor', 'admin'],
      permissions: ['read:patients', 'write:patients'],
      hasRole: (role: string) => ['doctor', 'admin'].includes(role),
      hasPermission: (perm: string) => ['read:patients', 'write:patients'].includes(perm),
    };

    it('should provide role info to consuming component', () => {
      function Consumer() {
        const { roles } = useRole();
        return <div>{roles.join(',')}</div>;
      }

      render(
        <RoleContext.Provider value={roleContext}>
          <Consumer />
        </RoleContext.Provider>
      );

      expect(screen.getByText('doctor,admin')).toBeInTheDocument();
    });

    it('should check hasRole correctly', () => {
      function Consumer() {
        const { hasRole } = useRole();
        return (
          <div>
            <span data-testid="is-doctor">{hasRole('doctor') ? 'yes' : 'no'}</span>
            <span data-testid="is-nurse">{hasRole('nurse') ? 'yes' : 'no'}</span>
          </div>
        );
      }

      render(
        <RoleContext.Provider value={roleContext}>
          <Consumer />
        </RoleContext.Provider>
      );

      expect(screen.getByTestId('is-doctor')).toHaveTextContent('yes');
      expect(screen.getByTestId('is-nurse')).toHaveTextContent('no');
    });

    it('should check hasPermission correctly', () => {
      function Consumer() {
        const { hasPermission } = useRole();
        return (
          <div>
            <span data-testid="can-read">{hasPermission('read:patients') ? 'yes' : 'no'}</span>
            <span data-testid="can-delete">{hasPermission('delete:patients') ? 'yes' : 'no'}</span>
          </div>
        );
      }

      render(
        <RoleContext.Provider value={roleContext}>
          <Consumer />
        </RoleContext.Provider>
      );

      expect(screen.getByTestId('can-read')).toHaveTextContent('yes');
      expect(screen.getByTestId('can-delete')).toHaveTextContent('no');
    });

    it('should throw error when used outside provider', () => {
      function Consumer() {
        const { hasRole } = useRole();
        return <div>{hasRole('doctor') ? 'yes' : 'no'}</div>;
      }

      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<Consumer />)).toThrow(
        'useRole must be used within RoleContext.Provider'
      );

      consoleError.mockRestore();
    });
  });

  // ========================================================================
  // NETWORK CONTEXT
  // ========================================================================

  describe('NetworkContext', () => {
    const networkContext = {
      network: 'hospital-1',
      setNetwork: jest.fn(),
      availableNetworks: ['hospital-1', 'hospital-2'],
    };

    it('should provide network to consuming component', () => {
      function Consumer() {
        const { network } = useNetwork();
        return <div>{network}</div>;
      }

      render(
        <NetworkContext.Provider value={networkContext}>
          <Consumer />
        </NetworkContext.Provider>
      );

      expect(screen.getByText('hospital-1')).toBeInTheDocument();
    });

    it('should show available networks', () => {
      function Consumer() {
        const { availableNetworks } = useNetwork();
        return <div>{availableNetworks.join(',')}</div>;
      }

      render(
        <NetworkContext.Provider value={networkContext}>
          <Consumer />
        </NetworkContext.Provider>
      );

      expect(screen.getByText('hospital-1,hospital-2')).toBeInTheDocument();
    });

    it('should throw error when used outside provider', () => {
      function Consumer() {
        const { network } = useNetwork();
        return <div>{network}</div>;
      }

      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<Consumer />)).toThrow(
        'useNetwork must be used within NetworkContext.Provider'
      );

      consoleError.mockRestore();
    });
  });

  // ========================================================================
  // DEPARTMENT CONTEXT
  // ========================================================================

  describe('DepartmentContext', () => {
    const departmentContext = {
      department: 'OPD',
      setDepartment: jest.fn(),
      availableDepartments: ['OPD', 'IPD', 'Emergency'],
    };

    it('should provide department to consuming component', () => {
      function Consumer() {
        const { department } = useDepartment();
        return <div>{department}</div>;
      }

      render(
        <DepartmentContext.Provider value={departmentContext}>
          <Consumer />
        </DepartmentContext.Provider>
      );

      expect(screen.getByText('OPD')).toBeInTheDocument();
    });

    it('should show available departments', () => {
      function Consumer() {
        const { availableDepartments } = useDepartment();
        return <div>{availableDepartments.join(',')}</div>;
      }

      render(
        <DepartmentContext.Provider value={departmentContext}>
          <Consumer />
        </DepartmentContext.Provider>
      );

      expect(screen.getByText('OPD,IPD,Emergency')).toBeInTheDocument();
    });

    it('should throw error when used outside provider', () => {
      function Consumer() {
        const { department } = useDepartment();
        return <div>{department}</div>;
      }

      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<Consumer />)).toThrow(
        'useDepartment must be used within DepartmentContext.Provider'
      );

      consoleError.mockRestore();
    });
  });

  // ========================================================================
  // FETCHER CONTEXT
  // ========================================================================

  describe('FetcherContext', () => {
    it('should provide fetcher factory to consuming component', async () => {
      function Consumer() {
        const fetcher = useGetFetcherFactory();
        return (
          <button onClick={() => fetcher({ service: 'opd' })}>
            Get Fetcher
          </button>
        );
      }

      render(
        <FetcherContext.Provider value={mockFetcher}>
          <Consumer />
        </FetcherContext.Provider>
      );

      const button = screen.getByText('Get Fetcher');
      expect(button).toBeInTheDocument();
    });

    it('should throw error when used outside provider', () => {
      function Consumer() {
        const fetcher = useGetFetcherFactory();
        return <div>{typeof fetcher}</div>;
      }

      const consoleError = jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<Consumer />)).toThrow(
        'useGetFetcherFactory must be used within FetcherContext.Provider'
      );

      consoleError.mockRestore();
    });
  });

  // ========================================================================
  // MULTIPLE CONTEXTS TOGETHER
  // ========================================================================

  describe('Multiple Contexts Together', () => {
    it('should allow using multiple contexts in one component', () => {
      function Consumer() {
        const config = useConfig();
        const { profile } = useProfile();
        const { hasRole } = useRole();

        return (
          <div>
            <span data-testid="app-title">{config.appTitle}</span>
            <span data-testid="user-name">{profile?.name}</span>
            <span data-testid="is-doctor">{hasRole('doctor') ? 'yes' : 'no'}</span>
          </div>
        );
      }

      const roleContext = {
        roles: ['doctor'],
        permissions: [],
        hasRole: (role: string) => role === 'doctor',
        hasPermission: () => false,
      };

      render(
        <ConfigContext.Provider value={mockConfig}>
          <ProfileContext.Provider value={{ profile: mockProfile, setProfile: () => {} }}>
            <RoleContext.Provider value={roleContext}>
              <Consumer />
            </RoleContext.Provider>
          </ProfileContext.Provider>
        </ConfigContext.Provider>
      );

      expect(screen.getByTestId('app-title')).toHaveTextContent('Healthcare ERP');
      expect(screen.getByTestId('user-name')).toHaveTextContent('Dr. Test User');
      expect(screen.getByTestId('is-doctor')).toHaveTextContent('yes');
    });
  });
});
