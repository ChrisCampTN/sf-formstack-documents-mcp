import { translateError } from "./errors.js";

interface HttpClientOptions {
  maxRetries?: number;
  retryDelayMs?: number;
}

export class HttpClient {
  private maxRetries: number;
  private retryDelayMs: number;

  constructor(options: HttpClientOptions = {}) {
    this.maxRetries = options.maxRetries ?? 3;
    this.retryDelayMs = options.retryDelayMs ?? 1000;
  }

  async get<T = unknown>(
    url: string,
    headers: Record<string, string>
  ): Promise<T> {
    return this.request<T>("GET", url, headers);
  }

  async post<T = unknown>(
    url: string,
    headers: Record<string, string>,
    body?: unknown
  ): Promise<T> {
    return this.request<T>("POST", url, headers, body);
  }

  async put<T = unknown>(
    url: string,
    headers: Record<string, string>,
    body?: unknown
  ): Promise<T> {
    return this.request<T>("PUT", url, headers, body);
  }

  async delete<T = unknown>(
    url: string,
    headers: Record<string, string>
  ): Promise<T> {
    return this.request<T>("DELETE", url, headers);
  }

  private async request<T>(
    method: string,
    url: string,
    headers: Record<string, string>,
    body?: unknown
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const reqHeaders: Record<string, string> = {
        Accept: "application/json",
        ...headers
      };
      const init: RequestInit = { method, headers: reqHeaders };

      if (body !== undefined) {
        reqHeaders["Content-Type"] = "application/json";
        init.body = JSON.stringify(body);
      }

      const response = await fetch(url, init);

      if (response.ok) {
        return (await response.json()) as T;
      }

      const errorBody = await response
        .json()
        .catch(() => ({ message: `HTTP ${response.status}` }));
      const errorMessage =
        (errorBody as { message?: string }).message ??
        `HTTP ${response.status}`;

      if (
        (response.status === 429 || response.status >= 500) &&
        attempt < this.maxRetries
      ) {
        lastError = new Error(errorMessage);
        const retryAfter = response.headers.get("Retry-After");
        const delayMs = retryAfter
          ? parseRetryAfter(retryAfter)
          : this.retryDelayMs * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }

      throw new Error(translateError(errorMessage));
    }

    throw lastError ?? new Error("Request failed after retries");
  }
}

function parseRetryAfter(value: string): number {
  const seconds = parseInt(value, 10);
  if (!isNaN(seconds)) return seconds * 1000;
  const date = new Date(value);
  if (!isNaN(date.getTime())) return Math.max(0, date.getTime() - Date.now());
  return 1000;
}
