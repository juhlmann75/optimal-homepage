import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './db';
import { addItem, addList, deleteItem, deleteList, getTodoLists, toggleItem } from './index';

beforeEach(async () => {
    await db.delete();
    await db.open();
});

describe('To-Do Lists', () => {
    it('reads lists with their items nested, in creation order', async () => {
        const groceries = (await addList('Groceries'))!;
        const chores = (await addList('Chores'))!;
        await addItem(chores, 'Vacuum');
        await addItem(groceries, 'Milk');
        await addItem(groceries, 'Eggs');

        expect(await getTodoLists()).toEqual([
            { id: groceries, title: 'Groceries', items: [
                { id: expect.any(Number), title: 'Milk', done: false },
                { id: expect.any(Number), title: 'Eggs', done: false },
            ] },
            { id: chores, title: 'Chores', items: [
                { id: expect.any(Number), title: 'Vacuum', done: false },
            ] },
        ]);
    });

    it('trims titles and rejects blank ones', async () => {
        expect(await addList('   ')).toBeNull();
        const listId = (await addList('  Weekend  '))!;
        expect(await addItem(listId, '\t')).toBeNull();
        await addItem(listId, '  Hike ');

        const [list] = await getTodoLists();
        expect(list.title).toBe('Weekend');
        expect(list.items.map((item) => item.title)).toEqual(['Hike']);
    });

    it('rejects an item for a list that does not exist', async () => {
        expect(await addItem(999, 'Orphan')).toBeNull();
        expect(await db.todoItems.count()).toBe(0);
    });

    it('toggles and deletes items', async () => {
        const listId = (await addList('Today'))!;
        const read = (await addItem(listId, 'Read'))!;
        const write = (await addItem(listId, 'Write'))!;

        await toggleItem(read, true);
        await deleteItem(write);

        const [list] = await getTodoLists();
        expect(list.items).toEqual([{ id: read, title: 'Read', done: true }]);
    });

    it('deletes a list together with its items, leaving other lists alone', async () => {
        const doomed = (await addList('Doomed'))!;
        const kept = (await addList('Kept'))!;
        await addItem(doomed, 'Gone');
        await addItem(kept, 'Stays');

        await deleteList(doomed);

        expect((await getTodoLists()).map((list) => list.title)).toEqual(['Kept']);
        expect((await db.todoItems.toArray()).map((item) => item.title)).toEqual(['Stays']);
    });
});
