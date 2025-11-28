import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { v4 as uuidv4 } from "uuid";
import { db, type Todo } from "./db";
import { useAppStore } from "./store";
import { translations } from "./i18n";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
    FaPlus,
    FaCheck,
    FaTrash,
    FaPlay,
    FaStop,
    FaGlobe,
    FaPen,
} from "react-icons/fa";

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge ? twMerge(clsx(inputs)) : clsx(inputs);
}

// --- 配置：漫画风颜色选项 ---
const COLOR_OPTIONS = [
    { id: "urgent", value: "#ef4444", label: "Urgent", bg: "bg-red-500" }, // 红色：紧急
    { id: "medium", value: "#f59e0b", label: "Medium", bg: "bg-amber-500" }, // 黄色：中等
    { id: "low", value: "#3b82f6", label: "Low", bg: "bg-blue-500" }, // 蓝色：一般
    { id: "default", value: "#171717", label: "Normal", bg: "bg-neutral-900" }, // 黑色：默认
];

// --- 视觉辅助：随机手写感旋转 ---
const getComicStyle = (id: string) => {
    const charCode = id.charCodeAt(0) + id.charCodeAt(id.length - 1);
    // 随机旋转 -1deg 到 1deg，轻微的不规则感
    const rotation = (charCode % 3) - 1;
    return { rotation };
};

function App() {
    // 使用 order 字段排序（order 越大越靠前）
    const todos = useLiveQuery(() =>
        db.todos.orderBy("order").reverse().toArray()
    );

    // 拖拽状态
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [dragOverId, setDragOverId] = useState<string | null>(null);

    const handleDragStart = (e: React.DragEvent, id: string) => {
        setDraggingId(id);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
        // 隐藏浏览器默认的拖拽镜像，避免出现“文字重影 / 拖拽镜像”
        try {
            // 使用空 Image 作为 drag image（兼容大多数浏览器）
            e.dataTransfer.setDragImage(new Image(), 0, 0);
        } catch (err) {
            // 某些环境可能不支持 setDragImage，忽略错误
        }
    };

    const handleDragOver = (e: React.DragEvent, id: string) => {
        e.preventDefault();
        if (dragOverId !== id) setDragOverId(id);
    };

    const handleDrop = async (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        const sourceId = draggingId ?? e.dataTransfer.getData("text/plain");
        setDraggingId(null);
        setDragOverId(null);
        if (!sourceId || sourceId === targetId || !todos) return;

        const items = [...todos];
        const from = items.findIndex((t) => t.id === sourceId);
        const to = items.findIndex((t) => t.id === targetId);
        if (from === -1 || to === -1) return;

        const [moved] = items.splice(from, 1);
        items.splice(to, 0, moved);

        // 重新分配 order：越靠前 order 值越大
        const updates = items.map((t, idx) => ({
            id: t.id,
            order: items.length - idx,
        }));

        await db.transaction("rw", db.todos, async () => {
            await Promise.all(
                updates.map((u) => db.todos.update(u.id, { order: u.order }))
            );
        });
    };

    const handleDragEnd = () => {
        setDraggingId(null);
        setDragOverId(null);
    };

    const {
        isInputMode,
        toggleInputMode,
        lang,
        toggleLang,
        selectedColor,
        setSelectedColor,
    } = useAppStore();
    const [inputValue, setInputValue] = useState("");

    const t = translations[lang];
    const focusingTask = todos?.find((t) => t.isFocusing);

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        try {
            await db.todos.add({
                id: uuidv4(),
                title: inputValue,
                completed: false,
                createdAt: Date.now(),
                isFocusing: false,
                color: selectedColor, // 保存选中的颜色
                order: Date.now(), // 确保新任务有 order，便于排序与拖拽
            });

            setInputValue("");
            toggleInputMode();
        } catch (err) {
            console.error("添加任务失败：", err);
        }
    };

    const toggleTodo = (id: string, completed: boolean) => {
        db.todos.update(id, { completed: !completed });
    };

    const deleteTodo = (id: string) => {
        db.todos.delete(id);
    };

    const toggleFocus = async (id: string) => {
        const task = await db.todos.get(id);
        if (task?.isFocusing) {
            await db.todos.update(id, { isFocusing: false });
        } else {
            await db.todos.toCollection().modify({ isFocusing: false });
            await db.todos.update(id, { isFocusing: true });
        }
    };

    // --- 专注模式：热血漫画分镜 ---
    if (focusingTask) {
        return (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white text-black p-6 animate-in fade-in duration-300">
                {/* 速度线背景 (Speed Lines) */}
                <div className="absolute inset-0 bg-[repeating-conic-gradient(transparent_0_15deg,#000_15deg_16deg)] opacity-10 pointer-events-none"></div>
                <div className="absolute inset-0 bg-white/80 pointer-events-none"></div>

                <h2 className="relative font-hand font-bold text-2xl mb-8 uppercase tracking-widest border-b-4 border-black pb-1">
                    {t.focusLabel}
                </h2>

                {/* 巨大的漫画字体 */}
                <h1 className="relative font-hand text-6xl md:text-8xl font-black text-center mb-16 leading-tight max-w-4xl drop-shadow-[4px_4px_0_rgba(0,0,0,1)] rotate-1">
                    {focusingTask.title}
                </h1>

                <div className="relative flex gap-8">
                    <button
                        onClick={() => toggleFocus(focusingTask.id)}
                        className="group flex flex-col items-center gap-3"
                    >
                        <div className="w-20 h-20 rounded-full border-4 border-black bg-white flex items-center justify-center hover:bg-black hover:text-white transition-colors shadow-[4px_4px_0_0_#000]">
                            <FaStop size={24} />
                        </div>
                        <span className="font-hand font-bold text-lg text-white">
                            {t.stopFocus}
                        </span>
                    </button>

                    <button
                        onClick={() => {
                            toggleTodo(focusingTask.id, false);
                            toggleFocus(focusingTask.id);
                        }}
                        className="group flex flex-col items-center gap-3"
                    >
                        <div className="w-20 h-20 rounded-full border-4 border-black bg-black text-white flex items-center justify-center hover:bg-white hover:text-black transition-colors shadow-[4px_4px_0_0_#000]">
                            <FaCheck size={32} />
                        </div>
                        <span className="font-hand font-bold text-lg text-white">
                            {t.completeFocus}
                        </span>
                    </button>
                </div>
            </div>
        );
    }

    // --- 主视图：黑白漫风格 ---
    return (
        // 全局字体应用手写体
        <div className="min-h-screen w-full bg-white text-black relative pb-40 overflow-x-hidden selection:bg-black selection:text-white font-['Patrick_Hand','Zcool_KuaiLe','cursive']">
            {/* 背景：漫画网点纸效果 (Halftone Pattern) */}
            <div
                className="fixed inset-0 pointer-events-none opacity-[0.15]"
                style={{
                    backgroundImage:
                        "radial-gradient(#000 2px, transparent 2px)",
                    backgroundSize: "20px 20px",
                }}
            ></div>

            {/* 顶部导航 */}
            <header className="fixed top-0 left-0 right-0 z-40 px-6 py-4 flex justify-between items-center bg-white/90 border-b-4 border-black">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black text-white flex items-center justify-center border-2 border-black rounded-sm transform -rotate-3">
                        <span className="font-bold text-xl">AZE</span>
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tighter">
                            {t.appTitle}
                        </h1>
                    </div>
                </div>

                <button
                    onClick={toggleLang}
                    className="px-4 py-1 bg-white border-2 border-black font-bold hover:bg-black hover:text-white transition-colors shadow-[2px_2px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                    {lang === "zh" ? "EN" : "中文"}
                </button>
            </header>

            {/* 任务列表区（主容器占满全屏，内容居中） */}
            <main className="w-[100vw] px-6 pt-28">
                <div className="max-w-4xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        {todos?.map((todo) => {
                            const style = getComicStyle(todo.id);
                            // 查找颜色对应的 Tailwind 类，如果没有则默认黑色
                            const colorObj =
                                COLOR_OPTIONS.find(
                                    (c) => c.id === todo.color
                                ) || COLOR_OPTIONS[3];

                            const dragging = draggingId === todo.id;
                            const dragOver = dragOverId === todo.id;

                            return (
                                <div
                                    key={todo.id}
                                    draggable
                                    onDragStart={(e) =>
                                        handleDragStart(e, todo.id)
                                    }
                                    onDragOver={(e) =>
                                        handleDragOver(e, todo.id)
                                    }
                                    onDrop={(e) => handleDrop(e, todo.id)}
                                    onDragEnd={handleDragEnd}
                                    className={cn(
                                        "group relative aspect-[4/3] flex flex-col p-6 bg-white border-[3px] border-black transition-all duration-300",
                                        // 漫画风硬阴影
                                        "shadow-[6px_6px_0_0_#000] hover:shadow-[10px_10px_0_0_#000] hover:-translate-y-1",
                                        todo.completed &&
                                            "opacity-60 bg-gray-100",
                                        dragging &&
                                            "opacity-40 scale-[0.98] z-10",
                                        dragOver &&
                                            !dragging &&
                                            "outline outline-4 outline-dashed outline-black/40"
                                    )}
                                    style={{
                                        transform: `rotate(${style.rotation}deg)`,
                                    }}
                                >
                                    {/* 🔴 关键特性：右上角的颜色标记 (模拟标签贴纸) */}
                                    <div
                                        className={cn(
                                            "absolute -top-3 -right-3 w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0_0_#000]",
                                            colorObj.bg
                                        )}
                                        title={colorObj.label}
                                    ></div>

                                    {/* 任务内容 */}
                                    <div
                                        className={cn(
                                            "flex-1 flex items-center justify-center text-center text-2xl font-bold leading-normal break-words",
                                            todo.completed &&
                                                "line-through decoration-4 decoration-black"
                                        )}
                                    >
                                        {todo.title}
                                    </div>

                                    {/* 底部操作栏 */}
                                    <div className="mt-4 pt-4 border-t-2 border-black/10 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() =>
                                                toggleTodo(
                                                    todo.id,
                                                    todo.completed
                                                )
                                            }
                                            className="hover:text-green-600 transition-colors"
                                        >
                                            <FaCheck size={20} />
                                        </button>

                                        {!todo.completed && (
                                            <button
                                                onClick={() =>
                                                    toggleFocus(todo.id)
                                                }
                                                className="hover:text-blue-600  transition-transform text-black"
                                            >
                                                <FaPlay size={20} />
                                            </button>
                                        )}

                                        <button
                                            onClick={() => deleteTodo(todo.id)}
                                            className="hover:text-red-600 transition-colors"
                                        >
                                            <FaTrash size={18} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* 空状态（占满宽度并居中，移除可能的阴影） */}
                    {todos?.length === 0 && (
                        <div className="w-full flex justify-center mt-32 opacity-50">
                            <div className="text-center max-w-2xl px-6 shadow-none drop-shadow-none">
                                <h2 className="text-4xl font-bold mb-2">
                                    ? ? ?
                                </h2>
                                <p className="text-2xl">{t.emptyState}</p>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* 底部输入框 (漫画对话框风格) */}
            <div className="fixed bottom-0 left-0 right-0 p-6 flex justify-center z-40 pointer-events-none">
                <div className="w-full max-w-xl pointer-events-auto">
                    {isInputMode ? (
                        <div className="bg-white border-[3px] border-black shadow-[8px_8px_0_0_#000] p-4 animate-in slide-in-from-bottom-10">
                            <form
                                onSubmit={addTask}
                                className="flex flex-col gap-4"
                            >
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder={t.placeholder}
                                    className="w-full bg-transparent text-3xl font-bold outline-none placeholder:text-gray-300"
                                    value={inputValue}
                                    onChange={(e) =>
                                        setInputValue(e.target.value)
                                    }
                                />

                                {/* 🔴 颜色选择器 */}
                                <div className="flex items-center justify-between border-t-2 border-black pt-3">
                                    <div className="flex gap-3">
                                        {t.urgency + ":"}
                                        {COLOR_OPTIONS.map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedColor(opt.id)
                                                }
                                                className={cn(
                                                    "w-8 h-8 rounded-full border-2 border-black transition-transform",
                                                    opt.bg,
                                                    selectedColor === opt.id
                                                        ? "scale-125 ring-2 ring-black ring-offset-2"
                                                        : "hover:scale-110 opacity-70 hover:opacity-100"
                                                )}
                                                title={opt.label}
                                            />
                                        ))}
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={toggleInputMode}
                                            className="px-4 py-2 bg-black text-white font-bold border-2 border-black hover:bg-white hover:text-black transition-colors"
                                        >
                                            X
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-2 bg-black text-white font-bold border-2 border-black hover:bg-white hover:text-black transition-colors"
                                        >
                                            OK!
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <button
                            onClick={toggleInputMode}
                            className="group mx-auto flex items-center gap-3 bg-white text-black px-8 py-4 border-[3px] border-black shadow-[6px_6px_0_0_#000] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#000] transition-all active:shadow-none active:translate-y-[6px]"
                        >
                            <FaPen className="animate-bounce" />
                            <span className="text-2xl font-bold tracking-widest">
                                {t.addTask}
                            </span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;
