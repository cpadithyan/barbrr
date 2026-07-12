/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#17140F",
        bgDarker: "#100E0A",
        card: "#1E1A13",
        ivory: "#F4EEE3",
        brass: "#C99A4B",
        red: "#9B3A32",
        green: "#7CA982",
        muted: "#A8988A",
      },
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
