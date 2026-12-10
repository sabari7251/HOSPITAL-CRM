/**
 * MFE Resiliency Circuit Breaker
 */

export class CircuitBreaker {
  private failureThreshold = 3;
  private failures: Map<string, number> = new Map();
  private openCircuits: Map<string, number> = new Map();
  private resetTimeoutMs = 30000; // 30 seconds

  public recordSuccess(serviceName: string): void {
    this.failures.delete(serviceName);
    this.openCircuits.delete(serviceName);
  }

  public recordFailure(serviceName: string): void {
    const current = (this.failures.get(serviceName) || 0) + 1;
    this.failures.set(serviceName, current);

    if (current >= this.failureThreshold) {
      this.openCircuits.set(serviceName, Date.now() + this.resetTimeoutMs);
    }
  }

  public isOpen(serviceName: string): boolean {
    const openUntil = this.openCircuits.get(serviceName);
    if (!openUntil) return false;

    if (Date.now() > openUntil) {
      this.openCircuits.delete(serviceName);
      this.failures.set(serviceName, 0);
      return false;
    }

    return true;
  }
}

export const circuitBreaker = new CircuitBreaker();
