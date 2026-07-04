import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#18202a",
        steel: "#5e6c7b",
        line: "#d8dee5",
        safety: "#f4b63d",
        pipe: "#2878c7",
      },
      boxShadow: {
        panel: "0 12px 30px rgba(24, 32, 42, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
