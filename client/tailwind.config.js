/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Pixelify Sans"', 'system-ui', 'sans-serif'],
        pixel: ['Silkscreen', 'monospace'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cosmic: {
          950: '#090D1F',
          900: '#101633',
          800: '#182047',
          700: '#242D61',
        },
      },
    },
  },
  plugins: [],
};
