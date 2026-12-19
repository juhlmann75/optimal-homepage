import Dexie, { Table } from 'dexie';

export interface StoredFolder {
    id?: number;
    name: string;
}

export interface StoredBookmark {
    id?: number;
    folderId: number;
    title?: string;
    url?: string;
    icon?: string;
}

export class BookmarksDB extends Dexie {
    bookmarks!: Table<StoredBookmark, number>;
    folders!: Table<StoredFolder, number>;

    constructor() {
        super('bookmarksDB');
        this.version(1).stores({
            folders: '++id',
            bookmarks: '++id, folderId',
        });
    }
}

export const db = new BookmarksDB();
