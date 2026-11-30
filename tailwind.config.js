
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",

  content: [
    "./public/index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "rgb(var(--color-primary) / <alpha-value>)",
          dark: "rgb(var(--color-primary-dark) / <alpha-value>)",
          light: "rgb(var(--color-primary-light) / <alpha-value>)",
          soft: "rgb(var(--color-primary-soft) / <alpha-value>)",
        },

        background: "rgb(var(--color-background) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",

        gray: {
          custom: "rgb(var(--color-gray-custom) / <alpha-value>)",
          dark: "rgb(var(--color-gray-dark) / <alpha-value>)",
          light: "rgb(var(--color-gray-light) / <alpha-value>)",
          soft: "rgb(var(--color-gray-soft) / <alpha-value>)",
        },

        text: {
          DEFAULT: "rgb(var(--color-text) / <alpha-value>)",
          secondary: "rgb(var(--color-text-secondary) / <alpha-value>)",
          muted: "rgb(var(--color-text-muted) / <alpha-value>)",
        },

        border: "rgb(var(--color-border) / <alpha-value>)",

        danger: {
          DEFAULT: "rgb(var(--color-danger) / <alpha-value>)",
          dark: "rgb(var(--color-danger-dark) / <alpha-value>)",
          light: "rgb(var(--color-danger-light) / <alpha-value>)",
        },
      },

      spacing: {
        "screen-inset": "12px",
        "panel-inset": "8px",
      },

      borderRadius: {
        panel: "14px",
        card: "16px",
      },

      screens: {
        xs: "375px",
      },
    },
  },

  plugins: [],
};
