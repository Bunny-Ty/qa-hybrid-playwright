import type { APIRequestContext, APIResponse } from '@playwright/test';

type Params = Record<string, string | number | boolean>;

/**
 * Thin wrapper around Playwright's APIRequestContext.
 * It adds the JSON Accept header and an optional bearer token,
 * and returns the raw response so tests can check any status code.
 */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
  ) {}

  /** Returns a new client that sends the given bearer token. */
  withToken(token: string): ApiClient {
    return new ApiClient(this.request, token);
  }

  get(path: string, params?: Params): Promise<APIResponse> {
    return this.request.get(path, { headers: this.headers(), params });
  }

  post(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.post(path, { headers: this.headers(), data });
  }

  put(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.put(path, { headers: this.headers(), data });
  }

  delete(path: string): Promise<APIResponse> {
    return this.request.delete(path, { headers: this.headers() });
  }

  private headers(): Record<string, string> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }
}