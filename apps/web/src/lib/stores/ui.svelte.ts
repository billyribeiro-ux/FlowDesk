interface UiState {
	sidebarOpen: boolean;
	sidebarCollapsed: boolean;
	commandPaletteOpen: boolean;
	theme: 'light' | 'dark' | 'system';
	isMobile: boolean;
}

const uiState: UiState = $state({
	sidebarOpen: true,
	sidebarCollapsed: false,
	commandPaletteOpen: false,
	theme: 'system',
	isMobile: false
});

export function getUi() {
	return uiState;
}

export function toggleSidebar() {
	uiState.sidebarOpen = !uiState.sidebarOpen;
}

export function toggleSidebarCollapse() {
	uiState.sidebarCollapsed = !uiState.sidebarCollapsed;
}

export function toggleCommandPalette() {
	uiState.commandPaletteOpen = !uiState.commandPaletteOpen;
}

export function setTheme(theme: 'light' | 'dark' | 'system') {
	uiState.theme = theme;
}

export function setMobile(isMobile: boolean) {
	uiState.isMobile = isMobile;
}
