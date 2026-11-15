// tailwind.config.ts
// Tailwind supplies the reset and a few layout utilities. Brand styles live in
// src/index.css as CSS variables so every colour comes from one place.
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
    extend: {
      colors: {
        paper: 'var(--paper)',
        band: 'var(--band)',
        navy: 'var(--navy)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        cyan: 'var(--cyan)',
        plum: 'var(--plum)',
      },
      fontFamily: {
        slab: ['var(--font-slab)'],
        sans: ['var(--font-sans)'],
      },
    },
  },
  plugins: [],
};

export default config;
