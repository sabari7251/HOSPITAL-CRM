/**
 * HTTP Middleware Interceptor Pipeline
 */

import { tokenManager } from '../auth/token.ts';

export interface RequestContext {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: unknown;
}

export type RequestInterceptor = (ctx: RequestContext) => RequestContext | Promise<RequestContext>;

export const authInterceptor: RequestInterceptor = (ctx) => {
  const token = tokenManager.getToken();
  if (token && !ctx.headers['Authorization']) {
    ctx.headers['Authorization'] = `Bearer ${token}`;
  }
  return ctx;
};

export const correlationInterceptor: RequestInterceptor = (ctx) => {
  if (!ctx.headers['X-Correlation-ID']) {
    ctx.headers['X-Correlation-ID'] = `corr-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }
  return ctx;
};
