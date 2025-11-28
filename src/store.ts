import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Language } from "./i18n";

type FilterType = "all" | "active" | "completed";

interface AppState {
    filter: FilterType;
    setFilter: (filter: FilterType) => void;
    isInputMode: boolean;
    toggleInputMode: () => void;
    lang: Language;
    toggleLang: () => void;

    // 新增：当前选中的颜色
    selectedColor: string;
    setSelectedColor: (color: string) => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            filter: "all",
            setFilter: (filter) => set({ filter }),
            isInputMode: false,
            toggleInputMode: () =>
                set((state) => ({ isInputMode: !state.isInputMode })),
            lang: "zh",
            toggleLang: () =>
                set((state) => ({ lang: state.lang === "zh" ? "en" : "zh" })),

            // 默认颜色 (black/gray)
            selectedColor: "default",
            setSelectedColor: (color) => set({ selectedColor: color }),
        }),
        {
            name: "flow-storage",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                lang: state.lang,
                selectedColor: state.selectedColor,
            }),
        }
    )
);
