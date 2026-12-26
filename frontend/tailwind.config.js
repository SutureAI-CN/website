/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#f8f6f1",
          warm: "#f2eee6",
        },
        sheet: "#ffffff",
        hairline: "#e8e3d8",
        brand: {
          DEFAULT: "#4f69c2",
          dark: "#3b52a4",
          soft: "#eef2fc",
          line: "#c7d3f1",
        },
        ink: {
          DEFAULT: "#26365f",
          body: "#3d4a69",
          muted: "#626d87",
        },
        good: {
          DEFAULT: "#4a7456",
          soft: "#f1f6f2",
          line: "#c7dccd",
        },
        warn: {
          DEFAULT: "#8c6a22",
          soft: "#faf5ea",
          line: "#e5d3a7",
        },
        bad: {
          DEFAULT: "#a24e36",
          soft: "#f9f1ee",
          line: "#e5c2b6",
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
        sheet: "0 1px 2px rgba(38, 54, 95, 0.04), 0 8px 24px -12px rgba(38, 54, 95, 0.09)",
        lift: "0 2px 6px rgba(38, 54, 95, 0.05), 0 14px 32px -14px rgba(38, 54, 95, 0.14)",
      },
    },
  },
  plugins: [],
};
