import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { parseBookmarksFile } from './parse';

export interface Bookmark {
    id: number;
    title?: string;
    url?: string;
    icon?: string;
}

export interface Folder {
    id: number;
    name: string;
    bookmarks: Bookmark[];
}

export interface ImportResult {
    folders: number;
    bookmarks: number;
}

/**
 * Replaces the whole Bookmark Library with the contents of an HTML bookmarks export.
 * Resolves once every write has committed. Throws, leaving the library untouched,
 * if the file isn't a bookmarks export or holds no Bookmarks.
 */
export async function importBookmarks(html: string): Promise<ImportResult> {
    const folders = parseBookmarksFile(html);
    if (folders.length === 0) {
        throw new Error('No bookmarks found in this file.');
    }

    await db.transaction('rw', db.folders, db.bookmarks, async () => {
        await db.bookmarks.clear();
        await db.folders.clear();
        for (const folder of folders) {
            const folderId = await db.folders.add({ name: folder.name });
            await db.bookmarks.bulkAdd(folder.bookmarks.map((bookmark) => ({ ...bookmark, folderId })));
        }
    });

    return {
        folders: folders.length,
        bookmarks: folders.reduce((total, folder) => total + folder.bookmarks.length, 0),
    };
}

/** Every Folder in import order, each with its Bookmarks. */
export async function getBookmarkLibrary(): Promise<Folder[]> {
    return db.transaction('r', db.folders, db.bookmarks, async () => {
        const [folders, bookmarks] = await Promise.all([db.folders.toArray(), db.bookmarks.toArray()]);
        return folders.map((folder) => ({
            id: folder.id!,
            name: folder.name,
            bookmarks: bookmarks
                .filter((bookmark) => bookmark.folderId === folder.id)
                .map(({ id, title, url, icon }) => ({ id: id!, title, url, icon })),
        }));
    });
}

/** Live Bookmark Library; undefined while loading. */
export function useBookmarkLibrary(): Folder[] | undefined {
    return useLiveQuery(getBookmarkLibrary);
}
