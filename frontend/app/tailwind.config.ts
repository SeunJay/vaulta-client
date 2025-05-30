/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        "./pages/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
        "./app/**/*.{ts,tsx}",
        "./src/**/*.{ts,tsx}",
    ],
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            colors: {
                darkOverlay: "rgba(9, 3, 0, 0.7)",
            },
            fontFamily: {},
            boxShadow: {
                "light-100":
                    "0px 12px 20px 0px rgba(184, 184, 184, 0.03), 0px 6px 12px 0px rgba(184, 184, 184, 0.02), 0px 2px 4px 0px rgba(184, 184, 184, 0.03)",
                "light-200": "10px 10px 20px 0px rgba(218, 213, 213, 0.10)",
                "light-300": "-10px 10px 20px 0px rgba(218, 213, 213, 0.10)",
                "dark-100": "0px 2px 10px 0px rgba(46, 52, 56, 0.10)",
                "dark-200": "2px 0px 20px 0px rgba(39, 36, 36, 0.04)",
                skeuomorphic: `
          inset 0px 0px 0px 1px rgba(10, 13, 18, 0.18),
          inset 0px -2px 0px 0px rgba(10, 13, 18, 0.05),
          0px 1px 2px 0px rgba(10, 13, 18, 0.05)
        `,
            },
            backgroundImage: {},
            screens: {
                xs: "420px",
            },
            zIndex: {
                9999: "9999",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: 0 },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: 0 },
                },
                fadeInUp: {
                    "0%": {
                        opacity: "0",
                        transform: "translateY(20px)",
                    },
                    "100%": {
                        opacity: "1",
                        transform: "translateY(0)",
                    },
                },
                rotate360: {
                    "0%": { transform: "rotate(0deg)" },
                    "100%": { transform: "rotate(360deg)" },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
                fadeInUp: "fadeInUp 0.4s ease-out forwards",
                rotate360: "rotate360 0.5s linear",
            },
        },
    },
    plugins: [
        require("tailwindcss-animate"),
        require("@tailwindcss/typography"),
        require("tailwind-scrollbar-hide"),
    ],
};
