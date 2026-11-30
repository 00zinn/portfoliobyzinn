/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Unbounded', 'Syne', 'Inter', 'sans-serif'],
        heading: ['Unbounded', 'Syne', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: '#0a0a0a',
        card: '#141414',
        'card-hover': '#1a1a1a',
        elevated: '#1f1f1f',
        muted: '#888888',
        secondary: '#999999',
        subtle: '#666666',
        line: 'rgba(255, 255, 255, 0.14)',
      },
      backgroundImage: {
        'dark-grid':
          'linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-40': '40px 40px',
      },
      boxShadow: {
        card: '0 12px 36px -8px rgba(0, 0, 0, 0.65)',
        'mono-glow': '0 0 28px -6px rgba(255, 255, 255, 0.16)',
      },
    },
  },
  plugins: [],
};
