import Dexie, { Table } from 'dexie';

export interface StoredTodoList {
    id?: number;
    title: string;
}

export interface StoredTodoItem {
    id?: number;
    todoListId: number;
    title: string;
    done?: boolean;
}

export class TodoListDB extends Dexie {
    todoLists!: Table<StoredTodoList, number>;
    todoItems!: Table<StoredTodoItem, number>;

    constructor() {
        super('todoListDB');
        this.version(1).stores({
            todoLists: '++id',
            todoItems: '++id, todoListId',
        });
    }
}

export const db = new TodoListDB();
