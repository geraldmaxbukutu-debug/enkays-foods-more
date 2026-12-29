import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Leaf green: brand, navigation, primary admin actions
        enkays: { 50: "#eef8f2", 100: "#d5eee0", 200: "#abddc2", 400: "#3fae78", 500: "#178a57", 600: "#0f7047", 700: "#0b5a39", 800: "#08462d", 900: "#063522", 950: "#042418" },
        // Palm oil: buying actions and deals
        palm: { 50: "#fff3ec", 100: "#ffe2d1", 500: "#d9531e", 600: "#bf4413", 700: "#9c360d" },
        // Garri yellow: price tags and highlights
        garri: { 100: "#fdf0c8", 300: "#fbd566", 400: "#f5bd2f" },
        ink: { 50: "#f6f8f6", 100: "#e8ece9", 200: "#d5dcd7", 300: "#aab4ae", 400: "#848f89", 500: "#5b6660", 600: "#47524c", 700: "#313b36", 900: "#141c18", 950: "#0b110e" },
      },
      fontFamily: {
        sans: ["'Figtree Variable'", "system-ui", "sans-serif"],
        display: ["'Bricolage Grotesque Variable'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
