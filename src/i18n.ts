// src/i18n.ts

export type Language = "zh" | "en";

export const translations = {
    zh: {
        appTitle: "我的任务",
        localFirst: "本地优先架构",
        emptyState: "进入心流状态。\n添加你的第一个任务。",
        placeholder: "接下来要做什么？",
        addTask: "添加任务",
        focusTitle: "当前专注",
        focusLabel: "心流模式",
        stopFocus: "停止",
        completeFocus: "完成",
        startFocus: "开始专注",
        delete: "删除",
        urgency: "紧急度",
    },
    en: {
        appTitle: "My Tasks",
        localFirst: "LOCAL-FIRST",
        emptyState: "Get into the flow. \n Add your first task.",
        placeholder: "What needs to be done?",
        addTask: "Add Task",
        focusTitle: "Current Flow",
        focusLabel: "FLOW MODE",
        stopFocus: "Stop",
        completeFocus: "Done",
        startFocus: "Start Focus",
        delete: "Delete",
        urgency: "urgency",
    },
};
