import { Parser } from 'htmlparser2';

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
    if (!looksLikeBookmarksExport(html)) {
        throw new Error('Not a bookmarks export');
    }

    const folders: ParsedFolder[] = [];
    const looseBookmarks: ParsedBookmark[] = [];
    // One entry per open <DL>: the Folder its Bookmarks belong to, or null at the top level.
    const lists: (ParsedFolder | null)[] = [];
    let pendingFolder: ParsedFolder | null = null;
    let folderName: string | null = null;
    let bookmark: (ParsedBookmark & { title: string }) | null = null;

    const parser = new Parser({
        onopentag(name, attributes) {
            if (name === 'dl') {
                lists.push(pendingFolder ?? (lists.length > 0 ? lists[lists.length - 1] : null));
                pendingFolder = null;
            } else if (name === 'h3') {
                folderName = '';
            } else if (name === 'a' && lists.length > 0) {
                bookmark = { title: '', url: attributes.href, icon: attributes.icon || undefined };
            }
        },
        ontext(text) {
            if (folderName !== null) folderName += text;
            if (bookmark) bookmark.title += text;
        },
        onclosetag(name) {
            if (name === 'dl') {
                lists.pop();
            } else if (name === 'h3' && folderName !== null) {
                pendingFolder = { name: folderName.trim() || 'Folder', bookmarks: [] };
                folders.push(pendingFolder);
                folderName = null;
            } else if (name === 'a' && bookmark) {
                const current = lists[lists.length - 1];
                (current ? current.bookmarks : looseBookmarks).push({ ...bookmark, title: bookmark.title.trim() });
                bookmark = null;
            }
        },
    });
    parser.end(html);

    const result = folders.filter((folder) => folder.bookmarks.length > 0);
    if (looseBookmarks.length > 0) {
        result.push({ name: LOOSE_BOOKMARKS_FOLDER, bookmarks: looseBookmarks });
    }
    return result;
}

/** The Netscape bookmark format: markup from the first character, with a list, list items and a link. */
function looksLikeBookmarksExport(html: string): boolean {
    return html.trimStart().startsWith('<')
        && /<dl/i.test(html)
        && /<\/dl/i.test(html)
        && /<dt/i.test(html)
        && /<a[^<>]href\s*=/i.test(html);
}
