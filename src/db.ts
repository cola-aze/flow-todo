import Dexie from "dexie";
import type { Table } from "dexie";

export interface Todo {
    id: string;
    title: string;
    completed: boolean;
    createdAt: number;
    isFocusing: boolean;
    // 新增：任务颜色/紧急度
    color: string;
    // 新增：用于保存显示顺序（数字，越大越靠前）
    order?: number;
}

export class FlowDB extends Dexie {
    todos!: Table<Todo>;

    constructor() {
        super("FlowTodoDB");
        // v1 -> v2: 新增 order 索引并为历史数据填充默认值
        this.version(1).stores({
            todos: "id, completed, createdAt",
        });

        this.version(2)
            .stores({
                todos: "id, completed, createdAt, order",
            })
            .upgrade(async (trans) => {
                // 为老数据补上 order 字段（使用 createdAt），无需重复写入索引字段
                await trans
                    .table("todos")
                    .toCollection()
                    .modify((t: any) => {
                        if (typeof t.order === "undefined") {
                            t.order = t.createdAt || Date.now();
                        }
                    });
            });
    }
}

export const db = new FlowDB();
