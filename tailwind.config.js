/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070D18',
          900: '#0B1528',
          850: '#0F1E38',
          800: '#142749',
          700: '#1E3A6D',
          600: '#2B529A',
        },
        ncb: {
          gold: '#C5A059',
          crimson: '#DC2626',
          emerald: '#059669',
          amber: '#D97706',
          blue: '#1D4ED8',
        }
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
