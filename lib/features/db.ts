import Dexie, { Table } from 'dexie';
import { FeatureKey } from './registry';

/** A choice the user made in Options. Features without one use their default. */
export interface FeatureChoice {
    key: FeatureKey;
    enabled: boolean;
}

/** Numeric ids used by the v1 schema, which stored a seeded row per Feature. */
const LEGACY_KEYS: Record<number, FeatureKey> = {
    1: 'bookmarks',
    2: 'dailyQuote',
    3: 'search',
    4: 'todoList',
};

export class FeaturesDB extends Dexie {
    featureChoices!: Table<FeatureChoice, FeatureKey>;

    constructor() {
        super('featureFlagsDB');
        this.version(1).stores({
            featureFlags: '++id',
        });
        // Dexie can't change a primary key, so choices move to a table keyed by Feature key.
        // Every v1 default was "on", so only Features the user switched off carry over.
        this.version(2).stores({
            featureChoices: 'key',
        }).upgrade(async (tx) => {
            const rows: { id: number, enabled: boolean }[] = await tx.table('featureFlags').toArray();
            const choices = rows
                .filter((row) => !row.enabled && LEGACY_KEYS[row.id] !== undefined)
                .map((row): FeatureChoice => ({ key: LEGACY_KEYS[row.id], enabled: false }));
            await tx.table('featureChoices').bulkAdd(choices);
        });
        this.version(3).stores({
            featureFlags: null,
        });
    }
}

export const db = new FeaturesDB();
