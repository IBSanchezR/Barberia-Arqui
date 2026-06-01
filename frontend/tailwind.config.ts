import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta "barbería clásica": carbón + dorado.
        ink: {
          950: '#0a0a0b',
          900: '#111113',
          800: '#1b1b1f',
          700: '#27272c',
        },
        gold: {
          400: '#e9c46a',
          500: '#d4a843',
          600: '#b8862f',
        },
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
};

export default config;
