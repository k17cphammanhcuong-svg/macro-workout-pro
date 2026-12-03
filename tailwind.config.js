/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './js/**/*.js'
  ],
  safelist: [
    // Dynamic grid & layout classes toggled in JS (Member Lean UI, mobile nav, sub-tabs)
    'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5',
    'lg:grid-cols-4', 'lg:grid-cols-5', 'lg:col-span-4', 'lg:col-span-8', 'lg:col-span-12',
    'hidden', 'block', 'flex', 'grid',
    // Dynamic status badges, dark mode colors, and animations generated in JS template strings
    {
      pattern: /^(bg|text|border)-(slate|orange|amber|emerald|rose|red|sky|indigo|teal|pink|blue|lime|purple)-(50|100|200|300|400|500|600|700|800|900|950)$/,
      variants: ['hover', 'dark', 'dark:hover']
    },
    'animate-pulse', 'animate-bounce', 'ring-1', 'ring-2', 'ring-orange-200', 'ring-orange-300'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', '"Noto Sans"', 'sans-serif']
      }
    }
  },
  plugins: []
};
