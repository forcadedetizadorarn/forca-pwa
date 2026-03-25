/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#003087',
        secondary: '#E07B00',
        background: '#F5F7FA'
      },
    },
  },
  plugins: [],
}