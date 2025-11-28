/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            fontFamily: {
                // 优先使用 Patrick Hand (英文)，然后使用 Zcool KuaiLe (中文)
                hand: ['"Patrick Hand"', '"Zcool KuaiLe"', "cursive"],
                sans: ["Inter", "system-ui", "sans-serif"],
            },
            colors: {
                // 定义一套专注的颜色
                flow: {
                    bg: "#ffffff",
                    card: "#ffffff",
                    text: "#2d3436",
                    primary: "#0984e3",
                    muted: "#b2bec3",
                },
            },
        },
    },
    plugins: [],
};
