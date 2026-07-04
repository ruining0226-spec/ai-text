import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#667085",
        line: "#e4e7ec",
        brand: {
          50: "#eff8ff",
          100: "#d1e9ff",
          600: "#1570ef",
          700: "#175cd3"
        },
        trade: {
          50: "#f0fdf9",
          100: "#ccfbef",
          600: "#0d9488",
          700: "#0f766e"
        }
      },
      boxShadow: {
        panel: "0 1px 2px rgba(16, 24, 40, 0.06)"
      }
    }
  },
  plugins: []
};

export default config;
