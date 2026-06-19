import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cowrie: {
          gold: "#f5c842",
          orange: "#f07c3e",
          dark: "#0a0b14",
          surface: "rgba(255,255,255,0.03)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "cowrie-gradient": "linear-gradient(135deg, #f5c842 0%, #f07c3e 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
