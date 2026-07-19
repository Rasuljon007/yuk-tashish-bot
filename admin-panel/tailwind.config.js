/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0B1220',
          900: '#0F1729',
          800: '#161F35',
          700: '#1E293F',
          600: '#2A3652',
        },
        amber: {
          500: '#E8871E',
          600: '#D3730F',
          400: '#F0A24C',
        },
        paper: '#F6F5F2',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
