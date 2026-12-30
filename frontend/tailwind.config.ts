import type { Config } from "tailwindcss";

const greenScale = {
  50: "#EEF3EF",
  100: "#DCE8E0",
  200: "#BDD4C5",
  300: "#95B8A2",
  400: "#6B977D",
  500: "#4B7B60",
  600: "#315C45",
  700: "#244633",
  800: "#1D3829",
  900: "#162B20",
  950: "#0E1B14",
};

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#315C45",
          ...greenScale,
        },
        green: greenScale,
        emerald: greenScale,
        africart: {
          green: "#315C45",
          "green-dark": "#244633",
          "brand-soft": "#EDF3EE",
          "brand-border": "#CFDDD3",
          ivory: "#F8F7F2",
          ink: "#202923",
          muted: "#6E7971",
          gold: "#C49A61",
          terra: "#A65D42",
          line: "#E6E8E1",
          soft: "#F0F1EA",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "Inter", "system-ui", "sans-serif"],
        heading: ['"Manrope"', '"DM Sans"', "system-ui", "sans-serif"],
      },
      maxWidth: {
        afri: "1280px",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        afri: "0 14px 38px rgba(32, 41, 35, 0.08)",
        "afri-sm": "0 8px 24px rgba(32, 41, 35, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
