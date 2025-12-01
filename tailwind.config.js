/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        chartreuse: {
          50: '#fafef0',
          100: '#f5fdde',
          200: '#ebfabd',
          300: '#e1f79c',
          400: '#d7f47b',
          500: '#d1e231',
          600: '#b8cb1a',
          700: '#8f9d14',
          800: '#66700e',
          900: '#3d4208',
        },
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#243b53',
          900: '#102a43',
        },
        mint: {
          50: '#f5fcfb',
          100: '#e6f7f5',
          200: '#d4f2ee',
          300: '#c1ede7',
          400: '#aededa',
          500: '#8dc9c3',
          600: '#6db4ac',
          700: '#4d9f95',
          800: '#3d7f76',
          900: '#2d5f57',
        },
      },
    },
  },
  plugins: [],
};
