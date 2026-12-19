import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './db';
import { getBookmarkLibrary, importBookmarks } from './index';

/** Shaped like a Chrome export: a toolbar folder, then other top-level items. */
const CHROME_EXPORT = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
    <DT><H3 PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>
    <DL><p>
        <DT><H3>Work</H3>
        <DL><p>
            <DT><A HREF="https://work.example/mail">Mail</A>
            <DT><H3>Docs</H3>
            <DL><p>
                <DT><A HREF="https://work.example/docs">Docs home</A>
            </DL><p>
            <DT><A HREF="https://work.example/calendar">Calendar</A>
        </DL><p>
        <DT><H3>Reading</H3>
        <DL><p>
            <DT><A HREF="https://news.example">News</A>
        </DL><p>
        <DT><H3>Work</H3>
        <DL><p>
            <DT><A HREF="https://work.example/wiki">Wiki</A>
        </DL><p>
        <DT><H3>Empty</H3>
        <DL><p>
        </DL><p>
    </DL><p>
    <DT><A HREF="https://loose.example">Loose link</A>
    <DT><H3>Other bookmarks</H3>
    <DL><p>
        <DT><A HREF="https://other.example">Other link</A>
    </DL><p>
</DL><p>
`;

const ONE_FOLDER_EXPORT = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<DL><p>
    <DT><H3>Fresh</H3>
    <DL><p>
        <DT><A HREF="https://fresh.example">Fresh link</A>
    </DL><p>
</DL><p>
`;

const summarise = async () =>
    (await getBookmarkLibrary()).map((folder) => [folder.name, folder.bookmarks.map((b) => b.title)]);

beforeEach(async () => {
    await db.delete();
    await db.open();
});

describe('importBookmarks', () => {
    it('flattens folders in document order, keeping repeated names and dropping empty folders', async () => {
        const result = await importBookmarks(CHROME_EXPORT);

        expect(await summarise()).toEqual([
            ['Work', ['Mail', 'Calendar']],
            ['Docs', ['Docs home']],
            ['Reading', ['News']],
            ['Work', ['Wiki']],
            ['Other bookmarks', ['Other link']],
            ['Other', ['Loose link']],
        ]);
        expect(result).toEqual({ folders: 6, bookmarks: 7 });
    });

    it('keeps each Bookmark\'s url', async () => {
        await importBookmarks(ONE_FOLDER_EXPORT);

        const [folder] = await getBookmarkLibrary();
        expect(folder.bookmarks).toEqual([
            { id: expect.any(Number), title: 'Fresh link', url: 'https://fresh.example', icon: undefined },
        ]);
    });

    it('keeps each Bookmark\'s icon', async () => {
        const icon = 'data:image/png;base64,iVBORw0KGgo=';
        await importBookmarks(`<!DOCTYPE NETSCAPE-Bookmark-file-1>
<DL><p>
    <DT><H3>Icons</H3>
    <DL><p>
        <DT><A HREF="https://icon.example" ADD_DATE="1700000000" ICON="${icon}">Has &amp; icon</A>
    </DL><p>
</DL><p>
`);

        const [folder] = await getBookmarkLibrary();
        expect(folder.bookmarks).toEqual([
            { id: expect.any(Number), title: 'Has & icon', url: 'https://icon.example', icon },
        ]);
    });

    it('replaces the previous library', async () => {
        await importBookmarks(CHROME_EXPORT);
        await importBookmarks(ONE_FOLDER_EXPORT);

        expect(await summarise()).toEqual([['Fresh', ['Fresh link']]]);
    });

    it('leaves the library untouched when the file is not a bookmarks export', async () => {
        await importBookmarks(ONE_FOLDER_EXPORT);

        await expect(importBookmarks('<html><body>hello</body></html>')).rejects.toThrow();
        expect(await summarise()).toEqual([['Fresh', ['Fresh link']]]);
    });

    it('leaves the library untouched when the export holds no Bookmarks', async () => {
        await importBookmarks(ONE_FOLDER_EXPORT);
        // Parseable (it has a link) but the link sits outside the bookmark list.
        const noBookmarks = '<p><a href="https://example.com">site</a></p><DL><p><DT><H3>Empty</H3><DL><p></DL><p></DL>';

        await expect(importBookmarks(noBookmarks)).rejects.toThrow('No bookmarks found');
        expect(await summarise()).toEqual([['Fresh', ['Fresh link']]]);
    });
});
