/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      animation: {
        'pulse-slow': 'pulse 2s ease-in-out infinite',
        'bounce-slow': 'bounce 1.5s infinite',
      },
      colors: {
        'primary': '#3B82F6',
        'secondary': '#8B5CF6',
      }
    },
  },
  plugins: [],
};