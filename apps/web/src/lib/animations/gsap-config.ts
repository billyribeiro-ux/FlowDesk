import { gsap } from 'gsap';

// Global defaults
gsap.defaults({
	ease: 'power2.out',
	duration: 0.3
});

// Reusable animation presets
export const animations = {
	fadeIn: { opacity: 0, y: 8, duration: 0.3 },
	fadeOut: { opacity: 0, y: -4, duration: 0.2 },
	scaleIn: { scale: 0.95, opacity: 0, duration: 0.25 },
	slideInRight: { x: 40, opacity: 0, duration: 0.3 },
	slideOutRight: { x: 40, opacity: 0, duration: 0.2 },
	overlayIn: { opacity: 0, duration: 0.2 }
} as const;

// Page transition
export function pageTransition(node: HTMLElement) {
	gsap.fromTo(node, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
}

// Modal animations
export function modalIn(overlay: HTMLElement, content: HTMLElement) {
	const tl = gsap.timeline();
	tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.2 });
	tl.fromTo(
		content,
		{ scale: 0.95, opacity: 0 },
		{ scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out' },
		'-=0.1'
	);
	return tl;
}

export function modalOut(overlay: HTMLElement, content: HTMLElement) {
	const tl = gsap.timeline();
	tl.to(content, { scale: 0.95, opacity: 0, duration: 0.15 });
	tl.to(overlay, { opacity: 0, duration: 0.15 }, '-=0.05');
	return tl;
}

// Toast animations
export function toastIn(node: HTMLElement) {
	return gsap.fromTo(
		node,
		{ x: 80, opacity: 0 },
		{ x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }
	);
}

export function toastOut(node: HTMLElement) {
	return gsap.to(node, { x: 80, opacity: 0, duration: 0.2, ease: 'power2.in' });
}

// Dropdown animations
export function dropdownIn(node: HTMLElement) {
	return gsap.fromTo(
		node,
		{ y: -4, opacity: 0 },
		{ y: 0, opacity: 1, duration: 0.15, ease: 'power2.out' }
	);
}

// Stagger list items
export function staggerIn(nodes: HTMLElement[], stagger = 0.05) {
	return gsap.fromTo(
		nodes,
		{ opacity: 0, y: 12 },
		{ opacity: 1, y: 0, stagger, duration: 0.3, ease: 'power2.out' }
	);
}
