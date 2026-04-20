/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}"
    ],
    theme: {
        extend: {
            colors: {
                primary: "#3b82f6",
                backgroundStart: "#0b1120",
                backgroundMid: "#0f172a",
                backgroundEnd: "#111827",
            },
            fontFamily: {
                sans: ["Inter", "sans-serif"],
            },
            backdropBlur: {
                xs: "2px",
            },
        },
    },
    plugins: [],
};
