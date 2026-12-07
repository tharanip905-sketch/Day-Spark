/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        crimson: '#8B1221',
        'crimson-bright': '#B81D31',
        burgundy: '#24060B',
        'near-black': '#0B080A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        'crimson-sm': '0 0 14px rgba(139, 18, 33, 0.35)',
        'crimson-md': '0 0 26px rgba(139, 18, 33, 0.5)',
        'crimson-lg': '0 0 40px rgba(184, 29, 49, 0.55)',
        glass: '0 10px 36px rgba(11, 8, 10, 0.72)',
      },
    },
  },
  plugins: [],
};
