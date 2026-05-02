import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        luupa: {
          bg: "#f5c0e5",
          accent: "#fa47a2",
          text: "#333333",
          surface: "#FFFFFF",
        },
      },
      borderRadius: {
        pebble: "2.5rem",
        "pebble-lg": "3rem",
        "pebble-xl": "3.5rem",
      },
      fontFamily: {
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(250, 71, 162, 0.12)",
        pebble: "0 12px 40px rgba(51, 51, 51, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
