/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
      },
    },
    extend: {
      colors: {
        primary: {
          50: "#FFF8F2",
          100: "#FFEBD9",
          200: "#FFD4B0",
          300: "#FFB67A",
          400: "#FF9A4D",
          500: "#FF8C42",
          600: "#F07030",
          700: "#C75624",
          800: "#9E4420",
          900: "#7F381C",
        },
        accent: {
          50: "#EFFBF9",
          100: "#D4F4F1",
          200: "#A9E8E1",
          300: "#72D8CD",
          400: "#3ECDC4",
          500: "#1DB9B0",
          600: "#12958D",
          700: "#0F7671",
          800: "#0E5E5A",
          900: "#0C4D4A",
        },
        warm: {
          50: "#FFFBF5",
          100: "#FFF5E8",
          200: "#FDEBD0",
          300: "#F5D9A8",
          900: "#3D2C1E",
          800: "#5C4431",
          700: "#7A5C45",
          600: "#997A60",
        },
      },
      fontFamily: {
        display: ["Quicksand", "system-ui", "sans-serif"],
        sans: ["Noto Sans SC", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "20px",
        "3xl": "28px",
      },
      boxShadow: {
        soft: "0 4px 24px rgba(61, 44, 30, 0.08)",
        card: "0 8px 32px rgba(61, 44, 30, 0.12)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "bounce-soft": "bounceSoft 0.6s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bounceSoft: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
        },
      },
    },
  },
  plugins: [],
};
