import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// Near-black canvas, white ink and greys, hairlines and pill buttons, and one blue for what's active or moving; light mode swaps them. Colours are CSS
// variables (globals.css) so light and dark mode swap in one place.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  // Dark, but not on a light floor (components/floor.tsx) unless a dark panel stands on it.
  darkMode: ["variant", ["&:is(.dark *):not(.paper *)", "&:is(.paper .dark *)"]],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: token("ink"),
        body: token("body"),
        muted: token("muted"),
        surface: token("surface"),
        stone: token("stone"),
        line: token("line"),
        canvas: token("canvas"),
        card: token("card"),
        danger: token("danger"),
        blue: token("blue"),
      },
      fontFamily: {
        display: ["var(--font-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 0 0 1px rgb(var(--ink) / 0.06), 0 1px 2px rgb(0 0 0 / 0.04), 0 2px 4px rgb(0 0 0 / 0.04)",
        pill: "0 0 0 1px rgb(var(--ink) / 0.08), 0 4px 4px rgb(0 0 0 / 0.04)",
        warm: "0 6px 16px rgba(78,50,23,0.04)",
        edge: "inset 0 0 0 0.5px rgb(var(--ink) / 0.075)",
      },
      letterSpacing: {
        body: "0",
      },
    },
  },
  // The opening's websites (components/opening.tsx): a computer on a screen that is wider than tall, a phone on one that is taller.
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("broad", "@media (min-aspect-ratio: 1/1)");
      addVariant("tall", "@media not all and (min-aspect-ratio: 1/1)");
    }),
  ],
} satisfies Config;
