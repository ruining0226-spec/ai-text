import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#090b10",
        "ink-soft": "#12141c",
        gold: "#d9b36a",
        cinnabar: "#b94b3a",
        jade: "#67b99a"
      },
      boxShadow: {
        aureate: "0 0 0 1px rgba(217, 179, 106, 0.18), 0 24px 80px rgba(0, 0, 0, 0.45)"
      }
    }
  },
  plugins: []
};

export default config;
