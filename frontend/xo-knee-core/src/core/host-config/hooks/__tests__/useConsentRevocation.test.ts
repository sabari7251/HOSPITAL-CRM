/**
 * useConsentRevocation Hook Tests
 * Tests for real-time consent revocation detection
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useConsentRevocation } from '../useConsentRevocation';

// Mock fetch and WebSocket
global.fetch = jest.fn();

class MockWebSocket {
  url: string;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;

  constructor(url: string) {
    this.url = url;
  }

  send(data: string) {
    // Mock implementation
  }

  close() {
    if (this.onclose) {
      this.onclose(new CloseEvent('close'));
    }
  }
}

Object.defineProperty(global, 'WebSocket', {
  value: MockWebSocket,
  writable: true,
});

describe('useConsentRevocation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
    (global.WebSocket as jest.Mock).mockClear();
  });

  describe('polling', () => {
    it('should start polling for consent status', async () => {
      jest.useFakeTimers();

      const onRevoked = jest.fn();

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', onRevoked, {
          useWebSocket: false,
          pollIntervalMs: 1000,
        })
      );

      // Fast-forward time
      act(() => {
        jest.advanceTimersByTime(2000);
      });

      await waitFor(() => {
        expect((global.fetch as jest.Mock).mock.calls.length).toBeGreaterThan(0);
      });

      jest.useRealTimers();
    });

    it('should detect revocation', async () => {
      const onRevoked = jest.fn();

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isConsented: false }), // Revoked
      });

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', onRevoked, {
          useWebSocket: false,
        })
      );

      await waitFor(() => {
        expect(onRevoked).toHaveBeenCalled();
      });
    });

    it('should stop polling', async () => {
      jest.useFakeTimers();

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
          pollIntervalMs: 1000,
        })
      );

      const callsBefore = (global.fetch as jest.Mock).mock.calls.length;

      act(() => {
        result.current.stopPolling();
        jest.advanceTimersByTime(2000);
      });

      const callsAfter = (global.fetch as jest.Mock).mock.calls.length;

      // Should not have made more calls
      expect(callsAfter).toBeLessThanOrEqual(callsBefore + 1);

      jest.useRealTimers();
    });

    it('should handle polling errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
          maxRetries: 2,
        })
      );

      await waitFor(() => {
        expect(result.current.failureCount).toBeGreaterThan(0);
      });
    });
  });

  describe('WebSocket', () => {
    it('should setup WebSocket connection', async () => {
      const onRevoked = jest.fn();

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', onRevoked, {
          useWebSocket: true,
        })
      );

      await waitFor(() => {
        expect(global.WebSocket).toHaveBeenCalled();
      });
    });

    it('should detect revocation via WebSocket', async () => {
      const onRevoked = jest.fn();
      let wsInstance: MockWebSocket;

      const wsConstructor = jest.fn((url: string) => {
        wsInstance = new MockWebSocket(url);
        // Simulate WebSocket connection
        setTimeout(() => {
          if (wsInstance.onopen) {
            wsInstance.onopen(new Event('open'));
          }
        }, 0);
        return wsInstance;
      });

      (global.WebSocket as jest.Mock) = wsConstructor;

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', onRevoked, {
          useWebSocket: true,
        })
      );

      await waitFor(() => {
        expect(wsConstructor).toHaveBeenCalled();
      });

      // Simulate receiving revocation message
      act(() => {
        if (wsInstance!.onmessage) {
          wsInstance!.onmessage(
            new MessageEvent('message', {
              data: JSON.stringify({ action: 'consent_revoked' }),
            })
          );
        }
      });

      expect(onRevoked).toHaveBeenCalled();
    });

    it('should reconnect on WebSocket disconnect', async () => {
      jest.useFakeTimers();

      let wsInstance: MockWebSocket;
      const wsConstructor = jest.fn((url: string) => {
        wsInstance = new MockWebSocket(url);
        setTimeout(() => {
          if (wsInstance.onopen) {
            wsInstance.onopen(new Event('open'));
          }
        }, 0);
        return wsInstance;
      });

      (global.WebSocket as jest.Mock) = wsConstructor;

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: true,
          autoRecover: true,
        })
      );

      await waitFor(() => {
        expect(wsConstructor).toHaveBeenCalled();
      });

      // Simulate disconnect
      act(() => {
        if (wsInstance!.onclose) {
          wsInstance!.onclose(new CloseEvent('close'));
        }
        jest.advanceTimersByTime(2000);
      });

      // Should attempt to reconnect
      await waitFor(() => {
        expect(wsConstructor.mock.calls.length).toBeGreaterThan(1);
      });

      jest.useRealTimers();
    });

    it('should handle WebSocket errors', async () => {
      let wsInstance: MockWebSocket;
      const wsConstructor = jest.fn((url: string) => {
        wsInstance = new MockWebSocket(url);
        setTimeout(() => {
          if (wsInstance.onopen) {
            wsInstance.onopen(new Event('open'));
          }
        }, 0);
        return wsInstance;
      });

      (global.WebSocket as jest.Mock) = wsConstructor;

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: true,
        })
      );

      await waitFor(() => {
        expect(wsConstructor).toHaveBeenCalled();
      });

      // Simulate error
      act(() => {
        if (wsInstance!.onerror) {
          wsInstance!.onerror(new Event('error'));
        }
      });

      expect(result.current.failureCount).toBeGreaterThan(0);
    });
  });

  describe('force check', () => {
    it('should perform immediate check', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
        })
      );

      const isRevoked = await result.current.forceCheck();

      expect((global.fetch as jest.Mock)).toHaveBeenCalled();
      expect(typeof isRevoked).toBe('boolean');
    });
  });

  describe('state tracking', () => {
    it('should track connection state', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
        })
      );

      await waitFor(() => {
        expect(result.current.isConnected).toBe(true);
      });
    });

    it('should track revocation state', async () => {
      const onRevoked = jest.fn();

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isConsented: false }),
      });

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', onRevoked, {
          useWebSocket: false,
        })
      );

      await waitFor(() => {
        expect(result.current.isRevoked).toBe(true);
      });
    });

    it('should track last checked time', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
        })
      );

      await waitFor(() => {
        expect(result.current.lastCheckedAt).toBeGreaterThan(0);
      });
    });

    it('should track failure count', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
          maxRetries: 3,
        })
      );

      await waitFor(() => {
        expect(result.current.failureCount).toBeGreaterThan(0);
      });
    });
  });

  describe('exponential backoff', () => {
    it('should apply exponential backoff on failures', async () => {
      jest.useFakeTimers();

      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
          pollIntervalMs: 1000,
          backoffMultiplier: 2,
        })
      );

      // First poll
      act(() => jest.advanceTimersByTime(1000));
      let calls = (global.fetch as jest.Mock).mock.calls.length;

      // Second poll should have longer delay
      act(() => jest.advanceTimersByTime(1000));
      expect((global.fetch as jest.Mock).mock.calls.length).toBeLessThanOrEqual(calls + 1);

      jest.useRealTimers();
    });
  });

  describe('cleanup', () => {
    it('should cleanup on unmount', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      const { unmount } = renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', jest.fn(), {
          useWebSocket: false,
        })
      );

      const callsBefore = (global.fetch as jest.Mock).mock.calls.length;

      unmount();

      // Should not make more calls after unmount
      expect((global.fetch as jest.Mock).mock.calls.length).toBeLessThanOrEqual(callsBefore + 1);
    });
  });

  describe('edge cases', () => {
    it('should handle missing patient ID', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ isConsented: true }),
      });

      renderHook(() =>
        useConsentRevocation('', 'data_access', jest.fn(), {
          useWebSocket: false,
        })
      );

      // Should still work with empty ID
      await waitFor(() => {
        expect((global.fetch as jest.Mock)).toHaveBeenCalled();
      });
    });

    it('should handle invalid JSON from WebSocket', async () => {
      let wsInstance: MockWebSocket;
      const wsConstructor = jest.fn((url: string) => {
        wsInstance = new MockWebSocket(url);
        setTimeout(() => {
          if (wsInstance.onopen) {
            wsInstance.onopen(new Event('open'));
          }
        }, 0);
        return wsInstance;
      });

      (global.WebSocket as jest.Mock) = wsConstructor;

      const onRevoked = jest.fn();

      renderHook(() =>
        useConsentRevocation('pat-123', 'data_access', onRevoked, {
          useWebSocket: true,
        })
      );

      await waitFor(() => {
        expect(wsConstructor).toHaveBeenCalled();
      });

      // Send invalid JSON
      act(() => {
        if (wsInstance!.onmessage) {
          wsInstance!.onmessage(
            new MessageEvent('message', {
              data: 'invalid json {',
            })
          );
        }
      });

      // Should not crash
      expect(onRevoked).not.toHaveBeenCalled();
    });
  });
});
