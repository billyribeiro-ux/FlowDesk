const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

interface RequestOptions extends RequestInit {
	params?: Record<string, string>;
}

class ApiClient {
	private baseUrl: string;

	constructor(baseUrl: string) {
		this.baseUrl = baseUrl;
	}

	private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
		const { params, ...fetchOptions } = options;

		let url = `${this.baseUrl}${endpoint}`;
		if (params) {
			const searchParams = new URLSearchParams(params);
			url += `?${searchParams.toString()}`;
		}

		const response = await fetch(url, {
			...fetchOptions,
			headers: {
				'Content-Type': 'application/json',
				...fetchOptions.headers
			},
			credentials: 'include'
		});

		if (!response.ok) {
			const error = await response.json().catch(() => ({ message: response.statusText }));
			throw new ApiError(response.status, error.message ?? 'Request failed');
		}

		if (response.status === 204) return undefined as T;
		return response.json();
	}

	get<T>(endpoint: string, options?: RequestOptions) {
		return this.request<T>(endpoint, { ...options, method: 'GET' });
	}

	post<T>(endpoint: string, body?: unknown, options?: RequestOptions) {
		return this.request<T>(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) });
	}

	put<T>(endpoint: string, body?: unknown, options?: RequestOptions) {
		return this.request<T>(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) });
	}

	patch<T>(endpoint: string, body?: unknown, options?: RequestOptions) {
		return this.request<T>(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) });
	}

	delete<T>(endpoint: string, options?: RequestOptions) {
		return this.request<T>(endpoint, { ...options, method: 'DELETE' });
	}
}

export class ApiError extends Error {
	status: number;

	constructor(status: number, message: string) {
		super(message);
		this.status = status;
		this.name = 'ApiError';
	}
}

export const api = new ApiClient(API_BASE);
