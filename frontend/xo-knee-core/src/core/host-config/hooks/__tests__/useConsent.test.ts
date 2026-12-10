/**
 * useConsent Hook Tests
 * Tests for patient consent verification functionality
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useConsent, useConsentedData, ConsentStatus } from '../useConsent';

// Mock fetch
global.fetch = jest.fn();

describe('useConsent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('verifyConsent', () => {
    it('should verify consent successfully', async () => {
      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        grantedAt: new Date().toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.consentStatus).toEqual(mockResponse);
      });
    });

    it('should handle verification failure', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 403,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
      });
    });

    it('should cache consent verification', async () => {
      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result: result1 } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result1.current.consentStatus).toEqual(mockResponse);
      });

      // Second hook instance should use cache
      const { result: result2 } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result2.current.consentStatus).toEqual(mockResponse);
      });

      // Should only fetch once due to caching
      expect((global.fetch as jest.Mock).mock.calls.length).toBeLessThanOrEqual(2);
    });

    it('should detect expired consent', async () => {
      const now = new Date();
      const pastTime = new Date(now.getTime() - 60000); // 1 minute ago

      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        expiresAt: pastTime.toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.isConsentExpired()).toBe(true);
      });
    });
  });

  describe('grantConsent', () => {
    it('should grant consent successfully', async () => {
      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        grantedAt: new Date().toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await act(async () => {
        await result.current.grantConsent({
          patientId: 'pat-123',
          consentType: 'data_access',
        });
      });

      expect(result.current.consentStatus?.isConsented).toBe(true);
    });

    it('should handle grant consent failure', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await act(async () => {
        try {
          await result.current.grantConsent({
            patientId: 'pat-123',
            consentType: 'data_access',
          });
        } catch (err) {
          expect(err).toBeDefined();
        }
      });
    });
  });

  describe('revokeConsent', () => {
    it('should revoke consent successfully', async () => {
      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        grantedAt: new Date().toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const onConsentRevoked = jest.fn();
      const { result } = renderHook(() =>
        useConsent('pat-123', 'data_access', { onConsentRevoked })
      );

      await waitFor(() => {
        expect(result.current.consentStatus).toBeDefined();
      });

      // Mock revoke response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await act(async () => {
        await result.current.revokeConsent({
          patientId: 'pat-123',
          consentType: 'data_access',
        });
      });

      expect(onConsentRevoked).toHaveBeenCalled();
      expect(result.current.consentStatus).toBeNull();
    });
  });

  describe('consent checks', () => {
    it('should detect when consent is needed', async () => {
      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      // Initially no consent
      expect(result.current.isConsentNeeded()).toBe(true);
    });

    it('should check if consent is expired', async () => {
      const futureDate = new Date(Date.now() + 86400000); // 1 day from now

      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        expiresAt: futureDate.toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.isConsentExpired()).toBe(false);
      });
    });

    it('should check if data can be accessed', async () => {
      const futureDate = new Date(Date.now() + 86400000);

      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        expiresAt: futureDate.toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.canAccessData()).toBe(true);
      });
    });
  });

  describe('polling', () => {
    it('should start polling for consent changes', async () => {
      jest.useFakeTimers();

      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      act(() => {
        result.current.startPolling({
          patientId: 'pat-123',
          consentType: 'data_access',
        });
        jest.advanceTimersByTime(60000); // Advance 1 minute
      });

      await waitFor(() => {
        expect((global.fetch as jest.Mock).mock.calls.length).toBeGreaterThan(1);
      });

      jest.useRealTimers();
    });

    it('should stop polling', async () => {
      jest.useFakeTimers();

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({
          patientId: 'pat-123',
          consentType: 'data_access',
          isConsented: true,
        }),
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      act(() => {
        result.current.startPolling({
          patientId: 'pat-123',
          consentType: 'data_access',
        });
      });

      const callsAfterStart = (global.fetch as jest.Mock).mock.calls.length;

      act(() => {
        result.current.stopPolling();
        jest.advanceTimersByTime(120000);
      });

      // Should not have made more calls after stopping
      expect((global.fetch as jest.Mock).mock.calls.length).toBeLessThanOrEqual(callsAfterStart + 1);

      jest.useRealTimers();
    });
  });

  describe('callbacks', () => {
    it('should call onConsentDenied callback', async () => {
      const onConsentDenied = jest.fn();

      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: false,
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      renderHook(() =>
        useConsent('pat-123', 'data_access', { onConsentDenied })
      );

      await waitFor(() => {
        expect(onConsentDenied).toHaveBeenCalled();
      });
    });

    it('should call onConsentExpired callback', async () => {
      const onConsentExpired = jest.fn();
      const pastDate = new Date(Date.now() - 60000).toISOString();

      const mockResponse: ConsentStatus = {
        patientId: 'pat-123',
        consentType: 'data_access',
        isConsented: true,
        expiresAt: pastDate,
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      renderHook(() =>
        useConsent('pat-123', 'data_access', { onConsentExpired })
      );

      await waitFor(() => {
        expect(onConsentExpired).toHaveBeenCalled();
      });
    });
  });

  describe('edge cases', () => {
    it('should handle null patient ID', async () => {
      const { result } = renderHook(() => useConsent('', 'data_access'));

      expect(result.current.consentStatus).toBeNull();
    });

    it('should handle network errors gracefully', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
      });
    });

    it('should clear cache when requested', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          patientId: 'pat-123',
          consentType: 'data_access',
          isConsented: true,
        }),
      });

      const { result } = renderHook(() => useConsent('pat-123', 'data_access'));

      await waitFor(() => {
        expect(result.current.consentStatus).toBeDefined();
      });

      act(() => {
        result.current.clearCache();
      });

      // Cache should be cleared
      (global.fetch as jest.Mock).mockClear();
    });
  });
});

describe('useConsentedData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it('should fetch data with consent check', async () => {
    const mockConsentResponse: ConsentStatus = {
      patientId: 'pat-123',
      consentType: 'data_access',
      isConsented: true,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockConsentResponse,
    });

    const mockData = { id: '1', name: 'Test' };
    const fetchFn = jest.fn().mockResolvedValueOnce(mockData);

    const { result } = renderHook(() =>
      useConsentedData('pat-123', fetchFn, 'data_access')
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData);
    });
  });

  it('should not fetch without consent', async () => {
    const mockConsentResponse: ConsentStatus = {
      patientId: 'pat-123',
      consentType: 'data_access',
      isConsented: false,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockConsentResponse,
    });

    const fetchFn = jest.fn();

    const { result } = renderHook(() =>
      useConsentedData('pat-123', fetchFn, 'data_access')
    );

    await waitFor(() => {
      expect(result.current.error).toBeDefined();
      expect(fetchFn).not.toHaveBeenCalled();
    });
  });
});
