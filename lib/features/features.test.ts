import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './db';
import { getFeatures, setEnabled } from './index';

const enabledByKey = async () =>
    Object.fromEntries((await getFeatures()).map((feature) => [feature.key, feature.enabled]));

beforeEach(async () => {
    await db.delete();
    await db.open();
});

describe('Features', () => {
    it('lists every Feature in registry order with its default', async () => {
        expect(await getFeatures()).toEqual([
            { key: 'bookmarks', name: 'Bookmarks', enabled: true },
            { key: 'dailyQuote', name: 'Daily Quote', enabled: true },
            { key: 'search', name: 'Search', enabled: true },
            { key: 'todoList', name: 'To-Do Lists', enabled: true },
        ]);
    });

    it("applies the user's choice over the default", async () => {
        await setEnabled('search', false);

        expect(await enabledByKey()).toEqual({
            bookmarks: true, dailyQuote: true, search: false, todoList: true,
        });
    });

    it('keeps an explicit choice when switched back to the default', async () => {
        await setEnabled('dailyQuote', false);
        await setEnabled('dailyQuote', true);

        expect((await enabledByKey()).dailyQuote).toBe(true);
        expect(await db.featureChoices.get('dailyQuote')).toEqual({ key: 'dailyQuote', enabled: true });
    });
});

describe('migration from the seeded v1 table', () => {
    it('keeps the Features a user switched off and drops the old table', async () => {
        await db.delete();
        const legacy = new Dexie('featureFlagsDB');
        legacy.version(1).stores({ featureFlags: '++id' });
        await legacy.table('featureFlags').bulkAdd([
            { id: 1, name: 'Bookmarks', enabled: true },
            { id: 2, name: 'Daily Motivational Quote', enabled: false },
            { id: 3, name: 'Search Engine', enabled: true },
            { id: 4, name: 'To-Do List', enabled: false },
        ]);
        legacy.close();

        await db.open();

        expect(await enabledByKey()).toEqual({
            bookmarks: true, dailyQuote: false, search: true, todoList: false,
        });
        expect(db.tables.map((table) => table.name)).toEqual(['featureChoices']);
    });
});
