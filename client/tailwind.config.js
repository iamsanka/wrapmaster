/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1a1a2e',
        secondary: '#c8a96e',
        background: '#faf8f4',
        brand: '#2d2d2d',
        highlight: '#e86c3a',
      },
    },
  },
  plugins: [],
}
