import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Tight Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Fraunces Variable"', "ui-serif", "Georgia", "serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
      colors: {
        night: {
          950: "#050408",
          900: "#08070c",
          850: "#0c0b11",
          800: "#111017",
          750: "#16151d",
          700: "#1d1c25",
          600: "#2a2833",
          500: "#45424f",
          400: "#6f6b7b",
          300: "#9a96a6",
          200: "#c6c3cf",
          100: "#e9e7ee",
          50: "#f7f6f9",
        },
        volt: { DEFAULT: "#a259ff", soft: "#c79bff", deep: "#7a2ff0", glow: "#b77bff" },
        ember: { DEFAULT: "#ff7a1a", soft: "#ffa860", deep: "#e85d00" },
        neon: { pink: "#ff3d8b", cyan: "#3df5ff", lime: "#c6ff3d" },
      },
      letterSpacing: { tightest: "-0.045em", widest2: "0.28em" },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 30px 60px -30px rgba(0,0,0,0.9)",
        volt: "0 0 0 1px rgba(162,89,255,0.5), 0 10px 40px -10px rgba(162,89,255,0.6)",
        ember: "0 10px 40px -12px rgba(255,122,26,0.65)",
      },
      keyframes: {
        kenburns: { "0%": { transform: "scale(1.08) translate3d(0,0,0)" }, "100%": { transform: "scale(1.18) translate3d(-2%,-1%,0)" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        glow: { "0%,100%": { opacity: "0.55" }, "50%": { opacity: "1" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        ping2: { "0%": { transform: "scale(1)", opacity: "0.7" }, "100%": { transform: "scale(2.6)", opacity: "0" } },
      },
      animation: {
        kenburns: "kenburns 22s ease-out forwards",
        marquee: "marquee 40s linear infinite",
        shimmer: "shimmer 1.8s infinite",
        glow: "glow 3.2s ease-in-out infinite",
        floaty: "floaty 6s ease-in-out infinite",
        ping2: "ping2 1.8s cubic-bezier(0,0,.2,1) infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
