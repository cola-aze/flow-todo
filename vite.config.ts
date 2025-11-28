import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.ico", "apple-touch-icon.png"],
            manifest: {
                name: "Flow Todo",
                short_name: "Flow",
                description: "极简心流任务管理",
                theme_color: "#ffffff",
                icons: [
                    {
                        src: "inage.png", // 你需要自己在 public 文件夹放图片
                        sizes: "192x192",
                        type: "image/png",
                    },
                    {
                        src: "image.png",
                        sizes: "512x512",
                        type: "image/png",
                    },
                ],
            },
        }),
    ],
});
