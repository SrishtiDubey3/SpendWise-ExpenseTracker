import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        base: '#151217',
        panel: '#211B23',
        card: '#100F12',
        elevated: '#252027',
        mauve: '#B48AAB',
        lavender: '#D6B4CF',
        ink: { DEFAULT: '#F5EFF5', soft: '#B7AAB7', mute: '#918491' },
        line: 'rgba(210, 180, 205, 0.15)',
      },
      boxShadow: {
        card: '0 1px 0 rgba(255, 255, 255, 0.03) inset, 0 24px 48px -28px rgba(0, 0, 0, 0.85)',
        glow: '0 0 0 1px rgba(214, 180, 207, 0.25), 0 8px 28px -8px rgba(180, 138, 171, 0.55)',
      },
    },
  },
  plugins: [],
} satisfies Config;
