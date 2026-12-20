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
        sage: {
          DEFAULT: "rgb(var(--color-sage-rgb, 156 175 136) / <alpha-value>)",
          dark: "rgb(var(--color-sage-dark-rgb, 95 122 79) / <alpha-value>)",
          header: "rgb(var(--color-sage-header-rgb, 63 82 56) / <alpha-value>)",
        },
        cream: {
          DEFAULT: "#FAF6EC",
          card: "#FFFDF7",
          muted: "#F2ECE0",
        },
        olive: {
          text: "#2F3A2B",
          muted: "#5C6856",
          border: "#D8D3C4",
        },
        amber: {
          accent: "rgb(var(--color-amber-accent-rgb, 201 138 61) / <alpha-value>)",
          hover: "#B3772F",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "4px",
        md: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
