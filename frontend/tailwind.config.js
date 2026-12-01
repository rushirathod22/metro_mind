/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#060b16",
          900: "#0a1120",
          800: "#0f172a",
          700: "#16223b",
        },
      },
    },
  },
  plugins: [],
};
