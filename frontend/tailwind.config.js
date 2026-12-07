/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f8f6f1",
        sheet: "#ffffff",
        hairline: "#e8e3d8",
        brand: {
          DEFAULT: "#4f69c2",
          dark: "#3d54a6",
          soft: "#eef2fc",
        },
        ink: {
          DEFAULT: "#26365f",
          muted: "#5b6884",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        sheet: "0 1px 2px rgba(38, 54, 95, 0.04), 0 6px 20px rgba(38, 54, 95, 0.04)",
      },
    },
  },
  plugins: [],
};
