import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';
import containerQueries from '@tailwindcss/container-queries';

export default {
  content: ['./src/**/*.{html,js,svelte,ts}', '../../packages/ui/src/**/*.{html,js,svelte,ts}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: { 50: 'var(--color-brand-50)', 100: 'var(--color-brand-100)', 200: 'var(--color-brand-200)', 300: 'var(--color-brand-300)', 400: 'var(--color-brand-400)', 500: 'var(--color-brand-500)', 600: 'var(--color-brand-600)', 700: 'var(--color-brand-700)', 800: 'var(--color-brand-800)', 900: 'var(--color-brand-900)', 950: 'var(--color-brand-950)' },
        neutral: { 0: 'var(--color-neutral-0)', 25: 'var(--color-neutral-25)', 50: 'var(--color-neutral-50)', 100: 'var(--color-neutral-100)', 200: 'var(--color-neutral-200)', 300: 'var(--color-neutral-300)', 400: 'var(--color-neutral-400)', 500: 'var(--color-neutral-500)', 600: 'var(--color-neutral-600)', 700: 'var(--color-neutral-700)', 800: 'var(--color-neutral-800)', 900: 'var(--color-neutral-900)', 950: 'var(--color-neutral-950)' },
        success: { 50: 'var(--color-success-50)', 500: 'var(--color-success-500)', 600: 'var(--color-success-600)', 700: 'var(--color-success-700)' },
        warning: { 50: 'var(--color-warning-50)', 500: 'var(--color-warning-500)', 600: 'var(--color-warning-600)' },
        error: { 50: 'var(--color-error-50)', 500: 'var(--color-error-500)', 600: 'var(--color-error-600)', 700: 'var(--color-error-700)' },
        info: { 50: 'var(--color-info-50)', 500: 'var(--color-info-500)', 600: 'var(--color-info-600)' },
      },
      fontFamily: { sans: ['var(--font-sans)'], mono: ['var(--font-mono)'], display: ['var(--font-display)'] },
      borderRadius: { sm: 'var(--radius-sm)', md: 'var(--radius-md)', lg: 'var(--radius-lg)', xl: 'var(--radius-xl)', '2xl': 'var(--radius-2xl)' },
      boxShadow: { xs: 'var(--shadow-xs)', sm: 'var(--shadow-sm)', md: 'var(--shadow-md)', lg: 'var(--shadow-lg)', xl: 'var(--shadow-xl)' },
      spacing: { sidebar: 'var(--sidebar-width)', 'sidebar-collapsed': 'var(--sidebar-collapsed-width)', topbar: 'var(--topbar-height)' },
      zIndex: { dropdown: '10', sticky: '20', overlay: '30', modal: '40', toast: '50', 'command-palette': '60', tooltip: '70' },
      maxWidth: { content: 'var(--content-max-width)' },
      width: { 'modal-sm': 'var(--modal-sm)', 'modal-md': 'var(--modal-md)', 'modal-lg': 'var(--modal-lg)', 'modal-xl': 'var(--modal-xl)' },
    },
  },
  plugins: [typography, containerQueries],
} satisfies Config;
