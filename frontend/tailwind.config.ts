import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14181C",
        paper: "#F7F5F0",
        brass: "#B8863B",
        "brass-light": "#D9B571",
        teal: "#1F4741",
        slate: "#5B6570",
        line: "#D8D3C7",
        alert: "#B23A34",
        success: "#2F6B4F",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      backgroundImage: {
        ledger: "repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(20,24,28,0.035) 28px)",
      },
    },
  },
  plugins: [],
};

export default config;
