/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1e3a8a", // blue-900
        secondary: "#3b82f6", // blue-500
        accent: "#60a5fa", // blue-400
        dark: {
          bg: "#0f172a", // slate-900
          card: "#1e293b", // slate-800
          border: "#334155", // slate-700
        },
      },
    },
  },
  plugins: [],
};
