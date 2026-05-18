/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0A0E17",
        card: "#111827",
        border: "#1F2937",
        primary: { DEFAULT: "#3B82F6", foreground: "#F9FAFB" },
        muted: { DEFAULT: "#1F2937", foreground: "#6B7280" },
      },
    },
  },
  plugins: [],
}
