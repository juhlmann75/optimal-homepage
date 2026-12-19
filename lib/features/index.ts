import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { FEATURES, FeatureKey } from './registry';

export type { FeatureKey } from './registry';

export interface Feature {
    key: FeatureKey;
    name: string;
    enabled: boolean;
}

/** Every Feature in registry order, with the user's choice applied over its default. */
export async function getFeatures(): Promise<Feature[]> {
    const choices = await db.featureChoices.toArray();
    const enabledByKey = new Map(choices.map((choice) => [choice.key, choice.enabled]));
    return FEATURES.map((feature) => ({
        key: feature.key,
        name: feature.name,
        enabled: enabledByKey.get(feature.key) ?? feature.defaultEnabled,
    }));
}

/** Live Features; undefined until the user's choices have loaded. */
export function useFeatures(): Feature[] | undefined {
    return useLiveQuery(getFeatures);
}

export async function setEnabled(key: FeatureKey, enabled: boolean): Promise<void> {
    await db.featureChoices.put({ key, enabled });
}
