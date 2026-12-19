import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False while rendering on the server and during hydration, true once on the client.
 * Use it to skip rendering browser-only UI (portals, the stored theme) until hydration is done.
 */
export function useHasMounted(): boolean {
    return useSyncExternalStore(subscribe, () => true, () => false);
}
