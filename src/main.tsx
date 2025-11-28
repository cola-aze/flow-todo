import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// 🔴 引入字体文件
import "@fontsource/patrick-hand";
import "@fontsource/zcool-kuaile";

import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>
);
