import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';

export interface TodoItem {
    id: number;
    title: string;
    done: boolean;
}

export interface TodoList {
    id: number;
    title: string;
    items: TodoItem[];
}

/** Every To-Do List in creation order, each with its To-Do Items. */
export async function getTodoLists(): Promise<TodoList[]> {
    return db.transaction('r', db.todoLists, db.todoItems, async () => {
        const [lists, items] = await Promise.all([db.todoLists.toArray(), db.todoItems.toArray()]);
        return lists.map((list) => ({
            id: list.id!,
            title: list.title,
            items: items
                .filter((item) => item.todoListId === list.id)
                .map((item) => ({ id: item.id!, title: item.title, done: !!item.done })),
        }));
    });
}

/** Live To-Do Lists; undefined while loading. */
export function useTodoLists(): TodoList[] | undefined {
    return useLiveQuery(getTodoLists);
}

/** Adds a To-Do List. Returns its id, or null if the title is blank. */
export async function addList(title: string): Promise<number | null> {
    const trimmed = title.trim();
    if (!trimmed) return null;
    return db.todoLists.add({ title: trimmed });
}

/** Adds a To-Do Item. Returns its id, or null if the title is blank or the list doesn't exist. */
export async function addItem(listId: number, title: string): Promise<number | null> {
    const trimmed = title.trim();
    if (!trimmed) return null;
    return db.transaction('rw', db.todoLists, db.todoItems, async () => {
        if (!(await db.todoLists.get(listId))) return null;
        return db.todoItems.add({ todoListId: listId, title: trimmed, done: false });
    });
}

export async function toggleItem(itemId: number, done: boolean): Promise<void> {
    await db.todoItems.update(itemId, { done });
}

export async function deleteItem(itemId: number): Promise<void> {
    await db.todoItems.delete(itemId);
}

/** Deletes a To-Do List together with all of its To-Do Items. */
export async function deleteList(listId: number): Promise<void> {
    await db.transaction('rw', db.todoLists, db.todoItems, async () => {
        await db.todoItems.where({ todoListId: listId }).delete();
        await db.todoLists.delete(listId);
    });
}
