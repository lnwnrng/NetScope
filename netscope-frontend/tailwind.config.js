/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAFAFA",
        surface: "#FFFFFF",
        subtle: "#F4F4F5",
        line: { DEFAULT: "#E5E5E5", strong: "#D4D4D8" },
        ink: { DEFAULT: "#18181B", soft: "#52525B" },
        muted: "#A1A1AA",
        accent: { DEFAULT: "#2563EB", hover: "#1D4ED8", soft: "#EFF6FF" },
        live: "#2563EB",
        paused: "#D97706",
        danger: "#DC2626",
      },
      fontFamily: {
        sans: ["Inter", "Microsoft YaHei", "微软雅黑", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', '"Cascadia Code"', "Consolas", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
}
