/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f6fa',
          100: '#e8edf5',
          200: '#cbd8ea',
          300: '#9db8d8',
          400: '#6693c2',
          500: '#4274ab',
          600: '#315d90',
          700: '#294b75',
          800: '#264061',
          900: '#0f1f38',
          950: '#0a1526',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
