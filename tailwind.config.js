/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      },
      colors: {
        'agri-green': '#10B981',
        'agri-lime': '#84CC16',
        'agri-brown': '#78350F',
        'agri-yellow': '#FACC15',
        'agri-dark': '#064E3B',
      }
    },
  },
  plugins: [],
}
