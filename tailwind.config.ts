import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./styles/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        secondary: "#0ea5e9"
      },
      boxShadow: {
        card: "0 10px 40px rgba(0,0,0,0.08)"
      }
    }
  },
  plugins: [require("@tailwindcss/typography")]
};

export default config;
