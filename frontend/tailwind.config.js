/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0D1117",
        surface: "#161B22",
        surfaceHover: "#1C2330",
        border: "#2A3140",
        text: "#E6EDF3",
        muted: "#8B95A5",
        mint: {
          DEFAULT: "#3DDC97",
          dim: "#2A9D6F",
        },
        amber: {
          DEFAULT: "#F5A623",
        },
        danger: "#F06464",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
};
