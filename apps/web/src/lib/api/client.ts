import type { z } from 'zod';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const API_VERSION = 'v1';

let _demoMode = false;
let _demoRequestFn: (<T>(method: string, path: string, body?: unknown) => ApiResult<T>) | null = null;

export function enableDemoMode(requestFn: <T>(method: string, path: string, body?: unknown) => ApiResult<T>) {
	_demoMode = true;
	_demoRequestFn = requestFn;
}

export function disableDemoMode() {
	_demoMode = false;
	_demoRequestFn = null;
}

export function isDemoModeEnabled(): boolean {
	return _demoMode;
}

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiErrorDetail };

export interface ApiErrorDetail {
	code: string;
	message: string;
	details?: Record<string, string[]>;
	request_id: string;
}

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
	accessToken = token;
}

export function getAccessToken(): string | null {
	return accessToken;
}

async function request<T>(
	method: string,
	path: string,
	body?: unknown,
	options?: { headers?: Record<string, string> }
): Promise<ApiResult<T>> {
	const url = `${API_BASE}/api/${API_VERSION}${path}`;

	const headers: Record<string, string> = {
		'Content-Type': 'application/json',
		...options?.headers
	};

	if (accessToken) {
		headers['Authorization'] = `Bearer ${accessToken}`;
	}

	try {
		const res = await fetch(url, {
			method,
			headers,
			body: body ? JSON.stringify(body) : undefined,
			credentials: 'include'
		});

		if (res.status === 204) {
			return { ok: true, data: undefined as T };
		}

		const json = await res.json();

		if (!res.ok) {
			// Auto-refresh on 401
			if (res.status === 401 && accessToken) {
				const refreshResult = await refreshAccessToken();
				if (refreshResult) {
					// Retry original request
					headers['Authorization'] = `Bearer ${accessToken}`;
					const retry = await fetch(url, {
						method,
						headers,
						body: body ? JSON.stringify(body) : undefined,
						credentials: 'include'
					});
					if (retry.ok) {
						if (retry.status === 204) return { ok: true, data: undefined as T };
						return { ok: true, data: await retry.json() };
					}
				}
				// Refresh failed — force login
				if (typeof window !== 'undefined') {
					window.location.href = '/login';
				}
			}

			return { ok: false, error: json.error };
		}

		return { ok: true, data: json as T };
	} catch (e) {
		return {
			ok: false,
			error: {
				code: 'NETWORK_ERROR',
				message: 'Unable to reach the server',
				request_id: 'local'
			}
		};
	}
}

async function refreshAccessToken(): Promise<boolean> {
	try {
		const res = await fetch(`${API_BASE}/api/${API_VERSION}/auth/refresh`, {
			method: 'POST',
			credentials: 'include'
		});
		if (res.ok) {
			const data = await res.json();
			accessToken = data.access_token;
			return true;
		}
		return false;
	} catch {
		return false;
	}
}

// Typed API methods
function dispatch<T>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
	if (_demoMode && _demoRequestFn) {
		return Promise.resolve(_demoRequestFn<T>(method, path, body));
	}
	return request<T>(method, path, body);
}

export const api = {
	get: <T>(path: string) => dispatch<T>('GET', path),
	post: <T>(path: string, body?: unknown) => dispatch<T>('POST', path, body),
	patch: <T>(path: string, body?: unknown) => dispatch<T>('PATCH', path, body),
	put: <T>(path: string, body?: unknown) => dispatch<T>('PUT', path, body),
	delete: <T>(path: string) => dispatch<T>('DELETE', path)
};
