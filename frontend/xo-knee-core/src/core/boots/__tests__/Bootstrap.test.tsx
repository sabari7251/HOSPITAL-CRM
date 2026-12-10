/**
 * Bootstrap Component Tests
 */

import { render, screen, waitFor } from '@testing-library/react';
import { Bootstrap } from '../Bootstrap';
import { IEnv } from '../../types';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '../../factories';

// Mock fetch
global.fetch = jest.fn();

describe('Bootstrap Component', () => {
  const mockEnv: IEnv = {
    BASE_URL: 'http://localhost:3000',
    APP_TITLE: 'Healthcare ERP',
    ENDPOINT_AUTH: 'http://localhost:8000/auth',
    ENDPOINT_HIS: 'http://localhost:8001/his',
  };

  const mockProfile = {
    id: 'user-1',
    name: 'Dr. Test User',
    email: 'test@example.com',
    department: 'OPD',
    roles: ['doctor', 'admin'],
    permissions: ['read:patients', 'write:patients'],
    entitlements: {
      departments: ['OPD', 'IPD', 'Emergency'],
      modules: ['opd', 'his', 'pacs'],
    },
  };

  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
    localStorage.clear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render children when profile is fetched successfully', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockProfile,
    });

    const queryClient = createQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <Bootstrap env={mockEnv}>
          <div data-testid="child-content">Hello from child</div>
        </Bootstrap>
      </QueryClientProvider>
    );

    // Wait for profile to load and child to render
    await waitFor(() => {
      expect(screen.getByTestId('child-content')).toBeInTheDocument();
      expect(screen.getByText('Hello from child')).toBeInTheDocument();
    });
  });

  it('should fetch profile from auth endpoint', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockProfile,
    });

    const queryClient = createQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <Bootstrap env={mockEnv}>
          <div>Content</div>
        </Bootstrap>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/auth/profile'),
        expect.any(Object)
      );
    });
  });

  it('should show error when BASE_URL is missing', () => {
    const invalidEnv: IEnv = {
      ...mockEnv,
      BASE_URL: undefined,
    };

    const queryClient = createQueryClient();

    // This should throw during createConfig
    expect(() => {
      render(
        <QueryClientProvider client={queryClient}>
          <Bootstrap env={invalidEnv}>
            <div>Content</div>
          </Bootstrap>
        </QueryClientProvider>
      );
    }).toThrow();
  });

  it('should handle 401 unauthorized response', async () => {
    const originalLocation = window.location;
    delete (window as any).location;
    window.location = { href: '' } as any;

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
    });

    const queryClient = createQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <Bootstrap env={mockEnv}>
          <div>Content</div>
        </Bootstrap>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(window.location.href).toBe('/auth/login');
    });

    window.location = originalLocation;
  });

  it('should show error UI on profile fetch failure', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    });

    const queryClient = createQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <Bootstrap env={mockEnv}>
          <div data-testid="child">Content</div>
        </Bootstrap>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to Load User Profile/i)).toBeInTheDocument();
    });
  });

  it('should include auth token in fetch headers if available', async () => {
    localStorage.setItem('auth_token', 'test-token-123');

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockProfile,
    });

    const queryClient = createQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <Bootstrap env={mockEnv}>
          <div>Content</div>
        </Bootstrap>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token-123',
          }),
        })
      );
    });
  });
});
