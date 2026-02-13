import type { User, Organization } from '$api/types';

interface AuthState {
	user: User | null;
	organization: Organization | null;
	isAuthenticated: boolean;
	isLoading: boolean;
}

const authState: AuthState = $state({
	user: null,
	organization: null,
	isAuthenticated: false,
	isLoading: true
});

export function getAuth() {
	return authState;
}

export function setAuth(user: User, organization: Organization) {
	authState.user = user;
	authState.organization = organization;
	authState.isAuthenticated = true;
	authState.isLoading = false;
}

export function clearAuth() {
	authState.user = null;
	authState.organization = null;
	authState.isAuthenticated = false;
	authState.isLoading = false;
}

export function setLoading(loading: boolean) {
	authState.isLoading = loading;
}
