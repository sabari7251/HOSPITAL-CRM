/**
 * Universal Event Bus & Cross-MFE PubSub Engine
 */

export type EventHandler<T = unknown> = (data: T) => void;

export class EventBus {
  private listeners: Map<string, Set<EventHandler>> = new Map();
  private broadcastChannel: BroadcastChannel | null = null;

  constructor(channelName = 'xo-platform-events') {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel(channelName);
        this.broadcastChannel.onmessage = (event) => {
          const { type, data } = event.data || {};
          if (type) {
            this.emitLocal(type, data);
          }
        };
      } catch {
        this.broadcastChannel = null;
      }
    }
  }

  public on<T = unknown>(event: string, handler: EventHandler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler as EventHandler);

    return () => {
      this.off(event, handler);
    };
  }

  public off<T = unknown>(event: string, handler: EventHandler<T>): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.delete(handler as EventHandler);
    }
  }

  public emit<T = unknown>(event: string, data?: T, crossTab = true): void {
    this.emitLocal(event, data);
    if (crossTab && this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type: event, data });
      } catch {
        // Silently ignore serialization error
      }
    }
  }

  private emitLocal<T = unknown>(event: string, data?: T): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data);
        } catch (err) {
          console.error(`[EventBus] Error handling event "${event}":`, err);
        }
      });
    }
  }
}

export const eventBus = new EventBus();
