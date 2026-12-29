import type { Config } from "tailwindcss";

// Colours are CSS variables (globals.css), so a dusk panel can sit inside a light room and every
// component inside it follows.
const c = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: c("ink"), body: c("body"), muted: c("muted"), room: c("room"), card: c("card"), lamp: c("lamp"), danger: c("danger") },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      borderRadius: { DEFAULT: "2px" },
      transitionTimingFunction: { door: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
} satisfies Config;
