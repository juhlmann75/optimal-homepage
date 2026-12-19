import parse from 'node-bookmarks-parser';
import { Bookmark as ParserNode } from 'node-bookmarks-parser/build/interfaces/bookmark';

export interface ParsedBookmark {
    title?: string;
    url?: string;
    icon?: string;
}

export interface ParsedFolder {
    name: string;
    bookmarks: ParsedBookmark[];
}

export const LOOSE_BOOKMARKS_FOLDER = 'Other';

/**
 * Flattens a browser's HTML bookmarks export into Folders, in document order.
 * Every source folder becomes its own Folder (names may repeat), folders without
 * Bookmarks are skipped, and Bookmarks outside any folder go into a last "Other" Folder.
 * Throws if the HTML isn't a bookmarks export.
 */
export function parseBookmarksFile(html: string): ParsedFolder[] {
    const folders: ParsedFolder[] = [];
    const looseBookmarks: ParsedBookmark[] = [];

    const visit = (nodes: ParserNode[] | undefined, current: ParsedFolder | null) => {
        (nodes ?? []).forEach((node) => {
            if (node.type === 'folder') {
                const folder: ParsedFolder = { name: node.title || 'Folder', bookmarks: [] };
                folders.push(folder);
                visit(node.children, folder);
            } else if (node.type === 'bookmark') {
                const bookmark = { title: node.title, url: node.url, icon: node.icon };
                (current ? current.bookmarks : looseBookmarks).push(bookmark);
            } else {
                // The parser wraps top-level items in a synthetic "Menu" root: not a Folder.
                visit(node.children, current);
            }
        });
    };
    visit(parse(html), null);

    const result = folders.filter((folder) => folder.bookmarks.length > 0);
    if (looseBookmarks.length > 0) {
        result.push({ name: LOOSE_BOOKMARKS_FOLDER, bookmarks: looseBookmarks });
    }
    return result;
}
