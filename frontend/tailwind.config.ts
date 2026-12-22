import type { Config } from "tailwindcss";

// Gogari brand palette, identical to the website (tailwind.config.ts there),
// plus the status tints a dashboard needs.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gg: {
          obsidian: "#191919",
          ink: "#191919",
          olive: "#343A32",
          stone: "#E5DFD4",
          ivory: "#F7F5F0",
          gold: "#B39A70",
          "gold-deep": "#8A7347", // gold that is dark enough for small text
          "gold-tint": "#F3ECDD",
          muted: "#625E57",
          border: "#E3DDD2",
          surface: "#F4F3F0",
          green: "#1B7A3D",
          "green-tint": "#E8F3EC",
          amber: "#9A6700",
          "amber-tint": "#FBF1DC",
          red: "#B42318",
          "red-tint": "#FCE9E7",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(25,25,25,.04), 0 10px 28px -16px rgba(25,25,25,.10)",
        lift: "0 2px 4px rgba(25,25,25,.04), 0 18px 40px -16px rgba(25,25,25,.18)",
        pop: "0 24px 60px -12px rgba(25,25,25,.28)",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        ping2: { "75%,100%": { transform: "scale(2.2)", opacity: "0" } },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        float: "float 7s ease-in-out infinite",
        ping2: "ping2 1.8s cubic-bezier(0,0,.2,1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
