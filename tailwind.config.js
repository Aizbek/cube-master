/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cube: {
          white: '#FFFFFF',
          yellow: '#FFD600',
          green: '#00A86B',
          blue: '#0051A2',
          orange: '#FF5800',
          red: '#C41E3A',
        }
      }
    },
  },
  plugins: [],
}
