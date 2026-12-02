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
        primary: {
          100: "#D6E4F0",
          500: "#1E56A0",
          600: "#163172",
        },
        secondary: {
          500: "#E07A5F",
          600: "#C9644A",
        },
        neutral: {
          100: "#F9FAFB",
          700: "#4B5563",
          900: "#1F2937",
        },
        badge: {
          sage: "#81B29A",
          amber: "#F2CC8F",
          emerald: "#2A9D8F",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
