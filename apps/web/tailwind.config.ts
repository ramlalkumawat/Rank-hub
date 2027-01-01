import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1E3A8A',
          hover: '#1E40AF',
          bright: '#2563EB',
          soft: '#EFF6FF',
        },
        accent: {
          DEFAULT: '#D97706',
          soft: '#FFFBEB',
        },
        success: {
          DEFAULT: '#059669',
          soft: '#ECFDF5',
        },
        danger: {
          DEFAULT: '#DC2626',
          soft: '#FEF2F2',
        },
        review: {
          DEFAULT: '#6D28D9',
          soft: '#F5F3FF',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-noto-devanagari)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
