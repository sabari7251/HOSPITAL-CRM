/**
 * Unified HttpClient Engine
 */

import { PlatformError } from './errors.ts';
import { authInterceptor, correlationInterceptor, type RequestContext, type RequestInterceptor } from './interceptors.ts';

export class HttpClient {
  private requestInterceptors: RequestInterceptor[] = [authInterceptor, correlationInterceptor];

  public use(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  public async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    let ctx: RequestContext = {
      url,
      method: options.method || 'GET',
      headers: (options.headers as Record<string, string>) || {},
      body: options.body,
    };

    for (const interceptor of this.requestInterceptors) {
      ctx = await interceptor(ctx);
    }

    try {
      const response = await fetch(ctx.url, {
        ...options,
        method: ctx.method,
        headers: {
          'Content-Type': 'application/json',
          ...ctx.headers,
        },
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw PlatformError.fromHttp(response.status, errorText);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return (await response.json()) as T;
      }
      return (await response.text()) as unknown as T;
    } catch (err: unknown) {
      if (err instanceof PlatformError) throw err;
      throw new PlatformError({
        code: 'NETWORK_ERROR',
        category: 'NETWORK',
        message: err instanceof Error ? err.message : 'Network request failed',
        retryable: true,
      });
    }
  }

  public get<T>(url: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(url, { method: 'GET', headers });
  }

  public post<T>(url: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(url, { method: 'POST', body: JSON.stringify(body), headers });
  }

  public put<T>(url: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(url, { method: 'PUT', body: JSON.stringify(body), headers });
  }

  public delete<T>(url: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(url, { method: 'DELETE', headers });
  }
}

export const api = new HttpClient();
