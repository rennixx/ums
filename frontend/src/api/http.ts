// Lightweight HTTP client wrapper using Fetch API
export const API_BASE = (import.meta as any).env?.VITE_API_BASE || '/api/v1';

export interface HttpError extends Error {
  status: number;
  data?: unknown;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    ...init,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const body = isJson ? await res.json().catch(() => undefined) : await res.text().catch(() => undefined);

  if (!res.ok) {
    const err = new Error((body as any)?.message || res.statusText) as HttpError;
    err.status = res.status;
    err.data = body;
    throw err;
  }

  return body as T;
}

export const http = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, { method: 'GET', ...(init || {}) }),
  post: <T>(path: string, data?: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'POST', body: data ? JSON.stringify(data) : undefined, ...(init || {}) }),
  put: <T>(path: string, data?: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'PUT', body: data ? JSON.stringify(data) : undefined, ...(init || {}) }),
  patch: <T>(path: string, data?: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined, ...(init || {}) }),
  delete: <T>(path: string, init?: RequestInit) => request<T>(path, { method: 'DELETE', ...(init || {}) }),
};
