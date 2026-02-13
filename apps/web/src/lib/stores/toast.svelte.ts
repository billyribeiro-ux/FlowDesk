export interface ToastItem {
	id: string;
	variant: 'success' | 'error' | 'warning' | 'info';
	title: string;
	description?: string;
	duration?: number;
	action?: { label: string; onclick: () => void };
}

const toastState: { items: ToastItem[] } = $state({ items: [] });

export function toast(options: Omit<ToastItem, 'id'>) {
	const id = crypto.randomUUID();
	const item: ToastItem = { id, ...options };
	toastState.items.push(item);

	const duration = options.duration ?? 5000;
	if (duration > 0) {
		setTimeout(() => dismiss(id), duration);
	}
}

export function dismiss(id: string) {
	const idx = toastState.items.findIndex((t) => t.id === id);
	if (idx !== -1) toastState.items.splice(idx, 1);
}

export function getToasts() {
	return toastState;
}
