import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: "#22d3ee",
        bg: "var(--bg)", surface: "var(--surface)", elevated: "var(--elevated)",
        line: "var(--border)", ink: "var(--text)", muted: "var(--muted)",
      },
      borderRadius: { xl2: "14px" },
      boxShadow: { card: "0 1px 2px rgba(0,0,0,.25), 0 8px 24px rgba(0,0,0,.18)", pop: "0 12px 40px rgba(0,0,0,.45)" },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"], mono: ["ui-monospace", "SFMono-Regular", "monospace"] },
    },
  },
  plugins: [],
};
export default config;
